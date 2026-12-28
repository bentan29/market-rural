import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common'
import type { Request } from 'express'
import { CreateContactDto } from './dto/create-contact.dto'
import { ContactUsService } from './contactUs.service'

//- El servidor de Next llama desde Vercel: la IP real de la persona llega en x-client-ip
function clientIp(req: Request): string {
    const forwarded = req.headers['x-client-ip'] ?? req.headers['x-forwarded-for']
    const value = Array.isArray(forwarded) ? forwarded[0] : forwarded
    return value?.split(',')[0]?.trim() || req.ip || 'unknown'
}

@Controller('contact')
export class ContactUsController {
    constructor(private readonly contact: ContactUsService) { }

    @Post()
    @HttpCode(HttpStatus.OK)
    async send(@Body() dto: CreateContactDto, @Req() req: Request) {
        await this.contact.send(dto, clientIp(req))
        return { ok: true }
    }
}