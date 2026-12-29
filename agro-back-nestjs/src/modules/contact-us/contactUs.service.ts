import { HttpException, HttpStatus, Injectable, InternalServerErrorException, Logger } from '@nestjs/common'
import { CreateContactDto } from './dto/create-contact.dto'
import { MailService } from '../mail/mail.service'

const WINDOW_MS = 60 * 60 * 1000 // 1 hora
const MAX_PER_IP = 5
const MAX_GLOBAL = 60
const CONTACT_TO = 'info@corbench.com'

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')

@Injectable()
export class ContactUsService {
    private readonly logger = new Logger(ContactUsService.name)

    //- Límite en memoria: alcanza para un formulario de contacto con una sola instancia
    private readonly hitsByIp = new Map<string, number[]>()
    private globalHits: number[] = []

    constructor(private readonly mail: MailService) {}

    async send(dto: CreateContactDto, ip: string): Promise<void> {
        //- Campo trampa lleno: se responde "bien" sin enviar nada, para que el bot no sepa que lo detectamos
        if (dto.company) return

        this.checkRate(ip)

        if (!this.mail.isConfigured()) {
            this.logger.error('Mail no configurado (RESEND_API_KEY / MAIL_FROM)')
            throw new InternalServerErrorException('No pudimos enviar tu mensaje. Probá de nuevo más tarde.')
        }

        const { name, email, phone, message } = dto

        const html = `
            <div style="font-family:Arial,sans-serif;font-size:15px;color:#1c1917;line-height:1.5">
                <h2 style="margin:0 0 16px">Nuevo mensaje desde Corbench</h2>
                <p style="margin:0 0 4px"><strong>Nombre:</strong> ${escapeHtml(name)}</p>
                <p style="margin:0 0 4px"><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p style="margin:0 0 16px"><strong>Teléfono:</strong> ${escapeHtml(phone)}</p>
                <p style="margin:0 0 4px"><strong>Mensaje:</strong></p>
                <p style="margin:0;white-space:pre-line">${escapeHtml(message)}</p>
            </div>`

        const text = `Nuevo mensaje desde Corbench\n\nNombre: ${name}\nEmail: ${email}\nTeléfono: ${phone}\n\nMensaje:\n${message}`

        try {
            await this.mail.send({
                to: CONTACT_TO,
                //- Al responder el mail, la respuesta va directo a quien escribió
                replyTo: email,
                subject: `Contacto web: ${name}`,
                html,
                text,
            })
        } catch (error) {
            this.logger.error(`No se pudo enviar el mail de contacto: ${(error as Error).message}`)
            throw new InternalServerErrorException('No pudimos enviar tu mensaje. Probá de nuevo más tarde.')
        }
    }

    //- Máximo MAX_PER_IP por IP y MAX_GLOBAL en total por hora
    private checkRate(ip: string) {
        const now = Date.now()
        const recent = (this.hitsByIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
        this.globalHits = this.globalHits.filter((t) => now - t < WINDOW_MS)

        if (recent.length >= MAX_PER_IP || this.globalHits.length >= MAX_GLOBAL) {
            throw new HttpException(
                'Enviaste muchos mensajes seguidos. Probá de nuevo más tarde.',
                HttpStatus.TOO_MANY_REQUESTS,
            )
        }

        recent.push(now)
        this.globalHits.push(now)
        this.hitsByIp.set(ip, recent)

        //- Limpieza para que el mapa no crezca sin límite
        if (this.hitsByIp.size > 5000) {
            for (const [key, times] of this.hitsByIp) {
                if (times.every((t) => now - t >= WINDOW_MS)) this.hitsByIp.delete(key)
            }
        }
    }
}