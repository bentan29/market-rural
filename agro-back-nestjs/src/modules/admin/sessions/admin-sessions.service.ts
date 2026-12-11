import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { AdminSessionsQueryDto } from './dto/admin-sessions-query.dto'

@Injectable()
export class AdminSessionsService {
    constructor(private readonly prisma: PrismaService) { }

    //? ---- Sesiones activas y vigentes
    async list(query: AdminSessionsQueryDto, adminId: string) {
        const page = query.page ?? 1
        const limit = query.limit ?? 20
        const q = query.q?.trim()

        const where: Prisma.SessionWhereInput = {
            isActive: true,
            expiresAt: { gt: new Date() },
            ...(query.userId ? { userId: query.userId } : {}),
            ...(q
                ? {
                    user: {
                        OR: [
                            { email: { contains: q, mode: 'insensitive' as const } },
                            { fullName: { contains: q, mode: 'insensitive' as const } },
                        ],
                    },
                }
                : {}),
        }

        const [rows, total] = await this.prisma.$transaction([
            this.prisma.session.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    userId: true,
                    userAgent: true,
                    ipAddress: true,
                    createdAt: true,
                    rotatedAt: true,
                    expiresAt: true,
                    user: { select: { id: true, fullName: true, email: true, role: true } },
                },
            }),
            this.prisma.session.count({ where }),
        ])

        const items = rows.map(({ rotatedAt, ...session }) => ({
            ...session,
            lastActivityAt: rotatedAt ?? session.createdAt,
            isOwn: session.userId === adminId,
        }))

        return { items, total, page, limit }
    }

    //? ---- Cierra una sesión puntual
    async revoke(id: string) {
        const { count } = await this.prisma.session.updateMany({
            where: { id, isActive: true },
            data: { isActive: false },
        })

        if (count === 0) throw new NotFoundException('La sesión no existe o ya estaba cerrada')
        return { ok: true }
    }
}