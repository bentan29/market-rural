import { HttpException, HttpStatus, Injectable, InternalServerErrorException, Logger } from '@nestjs/common'
import { Resend } from 'resend'
import { CreateContactDto } from './dto/create-contact.dto'

const WINDOW_MS = 60 * 60 * 1000 // 1 hora
const MAX_PER_IP = 5
const MAX_GLOBAL = 60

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

    async send(dto: CreateContactDto, ip: string): Promise<void> {
        //- Campo trampa lleno: se responde "bien" sin enviar nada, para que el bot no sepa que lo detectamos
        if (dto.company) return

        this.checkRate(ip)

        const apiKey = process.env.RESEND_API_KEY
        if (!apiKey) {
            this.logger.error('Falta RESEND_API_KEY')
            throw new InternalServerErrorException('No pudimos enviar tu mensaje. Probá de nuevo más tarde.')
        }

        const to = process.env.CONTACT_TO ?? 'info@corbench.com'
        const from = process.env.CONTACT_FROM ?? 'Corbench <no-reply@corbench.com>'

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
            const resend = new Resend(apiKey)
            const { error } = await resend.emails.send({
                from,
                to,
                //- Al responder el mail, la respuesta va directo a quien escribió
                replyTo: email,
                subject: `Contacto web: ${name}`,
                html,
                text,
            })

            if (error) throw new Error(error.message)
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