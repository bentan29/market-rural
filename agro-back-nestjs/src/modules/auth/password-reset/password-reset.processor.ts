import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq'
import { Logger } from '@nestjs/common'
import { Job } from 'bullmq'
import { envs } from 'src/core/config'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { MailService } from '../../mail/mail.service'
import { sha256 } from '../email-verification/email-verification.service'
import { PASSWORD_RESET_QUEUE } from './password-reset.constants'
import { PasswordResetService } from './password-reset.service'
import { buildPasswordResetEmail } from 'src/modules/mail/templates/password-reset.template'

@Processor(PASSWORD_RESET_QUEUE, { limiter: { max: 2, duration: 1000 } })
export class PasswordResetProcessor extends WorkerHost {
    private readonly logger = new Logger(PasswordResetProcessor.name)

    constructor(
        private readonly prisma: PrismaService,
        private readonly mail: MailService,
        private readonly passwordReset: PasswordResetService,
    ) {
        super()
    }

    async process(job: Job<{ userId: string }>): Promise<void> {
        const user = await this.prisma.user.findUnique({
            where: { id: job.data.userId },
            select: { id: true, email: true, fullName: true, isActive: true },
        })
        if (!user || !user.isActive) return

        //- El token se crea acá y no al pedirlo: el secreto nunca pasa por Redis
        const token = await this.passwordReset.issueToken(user.id)
        const url = `${envs.frontendUrl}/restablecer-contrasena?token=${encodeURIComponent(token)}`

        if (!this.mail.isConfigured()) {
            if (process.env.NODE_ENV !== 'production') {
                this.logger.warn(`[DEV] Resend no configurado. Enlace para restablecer la contraseña de ${user.email}: ${url}`)
            } else {
                this.logger.error('Resend no configurado: no se pudo enviar el correo de restablecimiento')
            }
            return
        }

        const email = buildPasswordResetEmail({
            name: user.fullName?.trim() || user.email.split('@')[0],
            url,
        })

        try {
            const emailId = await this.mail.send({
                to: user.email,
                ...email,
                idempotencyKey: `reset-password-${sha256(token).slice(0, 32)}`,
            })
            this.logger.log(`Correo de restablecimiento aceptado por Resend (id ${emailId}) para ${user.email}`)
        } catch (error) {
            this.logger.error(`Correo de restablecimiento falló para ${user.email}: ${error instanceof Error ? error.message : error}`)
            throw error // BullMQ lo reintenta
        }
    }

    @OnWorkerEvent('failed')
    onFailed(job: Job, error: Error) {
        if (job.attemptsMade >= (job.opts.attempts ?? 1)) {
            this.logger.error(`Restablecimiento de ${job.data.userId} sin enviar tras ${job.attemptsMade} intentos: ${error.message}`)
        }
    }
}