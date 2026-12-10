import { InjectQueue } from '@nestjs/bullmq'
import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { Role, VerificationPurpose } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import { Queue } from 'bullmq'
import { randomBytes } from 'node:crypto'
import { SALT_ROUNDS } from 'src/common/constants'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { sha256 } from '../email-verification/email-verification.service'
import { PASSWORD_RESET_QUEUE } from './password-reset.constants'

const PURPOSE = VerificationPurpose.PASSWORD_RESET
const TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hora
const COOLDOWN_MS = 60 * 1000
const MAX_PER_HOUR = 3
const HOUR_MS = 60 * 60 * 1000

//- Siempre la misma respuesta, exista o no el email (anti-enumeración)
const NEUTRAL = { ok: true } as const

@Injectable()
export class PasswordResetService {

    private readonly logger = new Logger(PasswordResetService.name)

    constructor(
        private readonly prisma: PrismaService,
        @InjectQueue(PASSWORD_RESET_QUEUE) private readonly queue: Queue,
    ) { }


    //? ---- "Olvidé mi contraseña": nunca revela si el email existe ni si se aplicó un límite
    async request(rawEmail: string) {
        try {
            const email = rawEmail.trim().toLowerCase()

            const user = await this.prisma.user.findUnique({
                where: { email },
                select: { id: true, isActive: true, role: true },
            })
            if (!user || !user.isActive) return NEUTRAL

            //- Las cuentas ADMIN no recuperan contraseña por email (se crean con seed).
            //  Misma respuesta neutra: no se revela que existe ni que es admin.
            if (user.role === Role.ADMIN) return NEUTRAL

            const now = Date.now()
            const recent = await this.prisma.verificationToken.findMany({
                where: { userId: user.id, purpose: PURPOSE, createdAt: { gte: new Date(now - HOUR_MS) } },
                orderBy: { createdAt: 'desc' },
                select: { createdAt: true },
            })

            //- Pasado el límite o dentro de la espera: se ignora en silencio, con la misma respuesta
            if (recent.length >= MAX_PER_HOUR) return NEUTRAL
            if (recent[0] && now - recent[0].createdAt.getTime() < COOLDOWN_MS) return NEUTRAL

            await this.queue.add(
                'reset-password',
                { userId: user.id },
                {
                    jobId: `reset-password-${user.id}`, // un segundo pedido pendiente no se duplica
                    attempts: 5,
                    backoff: { type: 'exponential', delay: 30_000 },
                    removeOnComplete: true,
                    removeOnFail: true,
                },
            )
        } catch (error) {
            //- Si algo falla, el usuario no tiene por qué enterarse (y no se filtra información)
            this.logger.error(`Olvidé contraseña: ${error instanceof Error ? error.message : error}`)
        }

        return NEUTRAL
    }


    //? ---- Lo llama el procesador: crea el token e invalida los anteriores
    async issueToken(userId: string): Promise<string> {
        const raw = randomBytes(32).toString('base64url')
        const now = new Date()

        await this.prisma.$transaction([
            this.prisma.verificationToken.updateMany({
                where: { userId, purpose: PURPOSE, usedAt: null },
                data: { usedAt: now },
            }),
            this.prisma.verificationToken.create({
                data: {
                    userId,
                    purpose: PURPOSE,
                    tokenHash: sha256(raw), // en la base nunca queda el token real
                    expiresAt: new Date(now.getTime() + TOKEN_TTL_MS),
                },
            }),
        ])

        return raw
    }


    //? ---- Cambia la contraseña con el token del enlace
    async reset(rawToken: string, newPassword: string) {
        const now = new Date()

        const token = await this.prisma.verificationToken.findUnique({
            where: { tokenHash: sha256(rawToken) },
            select: {
                id: true, userId: true, purpose: true, expiresAt: true, usedAt: true,
                user: { select: { isActive: true, role: true } },
            },
        })

        //- Un ADMIN nunca cambia la contraseña por este camino (mismo error genérico)
        if (
            !token ||
            token.purpose !== PURPOSE ||
            !token.user.isActive ||
            token.user.role === Role.ADMIN
        ) {
            throw new BadRequestException({ message: 'El enlace no es válido.', code: 'TOKEN_INVALID' })
        }
        if (token.usedAt) {
            throw new BadRequestException({
                message: 'Este enlace ya se usó o fue reemplazado por uno más nuevo. Pedí uno nuevo.',
                code: 'TOKEN_USED',
            })
        }
        if (token.expiresAt <= now) {
            throw new BadRequestException({ message: 'El enlace venció. Pedí uno nuevo.', code: 'TOKEN_EXPIRED' })
        }

        const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS)

        //- Atómico: o pasa todo (token consumido, contraseña nueva, sesiones cerradas) o no pasa nada
        const done = await this.prisma.$transaction(async (tx) => {
            const { count } = await tx.verificationToken.updateMany({
                where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
                data: { usedAt: now },
            })
            if (count === 0) return false

            await tx.user.update({ where: { id: token.userId }, data: { password: passwordHash } })

            //- Si recibió el enlace en su correo, el email también quedó probado
            await tx.user.updateMany({
                where: { id: token.userId, emailVerifiedAt: null },
                data: { emailVerifiedAt: now },
            })

            //- Cualquier otro enlace pendiente (verificación o reset) queda sin efecto
            await tx.verificationToken.updateMany({
                where: { userId: token.userId, usedAt: null },
                data: { usedAt: now },
            })

            //- Se cierran todas las sesiones: si alguien más tenía acceso, lo pierde
            await tx.session.updateMany({
                where: { userId: token.userId, isActive: true },
                data: { isActive: false },
            })

            return true
        })

        if (!done) {
            throw new BadRequestException({ message: 'El enlace ya no es válido. Pedí uno nuevo.', code: 'TOKEN_INVALID' })
        }

        return { ok: true }
    }
}