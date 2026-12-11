import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { AdminInquiriesQueryDto } from './dto/admin-inquiries-query.dto'

@Injectable()
export class AdminInquiriesService {
    constructor(private readonly prisma: PrismaService) { }

    //? ---- Listado con filtros y paginación
    async list(query: AdminInquiriesQueryDto) {
        const page = query.page ?? 1
        const limit = query.limit ?? 20
        const q = query.q?.trim()

        const where: Prisma.InquiryWhereInput = {
            ...(query.listingId ? { listingId: query.listingId } : {}),
            ...(query.sellerId ? { sellerId: query.sellerId } : {}),
            ...(query.filter === 'unread' ? { readAt: null } : {}),
            ...(query.filter === 'failed' ? { notifyError: { not: null } } : {}),
            ...(q
                ? {
                    OR: [
                        { name: { contains: q, mode: 'insensitive' as const } },
                        { email: { contains: q, mode: 'insensitive' as const } },
                        { message: { contains: q, mode: 'insensitive' as const } },
                        { listing: { title: { contains: q, mode: 'insensitive' as const } } },
                    ],
                }
                : {}),
        }

        const [items, total] = await this.prisma.$transaction([
            this.prisma.inquiry.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    message: true,
                    readAt: true,
                    emailSentAt: true,
                    whatsappSentAt: true,
                    notifyError: true,
                    createdAt: true,
                    listing: { select: { id: true, title: true, slug: true } },
                    seller: { select: { id: true, displayName: true } },
                },
            }),
            this.prisma.inquiry.count({ where }),
        ])

        return { items, total, page, limit }
    }

    //? ---- Detalle completo
    async detail(id: string) {
        const inquiry = await this.prisma.inquiry.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                whatsapp: true,
                message: true,
                readAt: true,
                emailSentAt: true,
                whatsappSentAt: true,
                notifyError: true,
                createdAt: true,
                listing: { select: { id: true, title: true, slug: true } },
                seller: { select: { id: true, displayName: true, userId: true } },
                user: { select: { id: true, fullName: true, email: true } },
            },
        })

        if (!inquiry) throw new NotFoundException('Consulta no encontrada')
        return inquiry
    }

    //? ---- Borrado (spam o abuso). No toca nada más.
    async remove(id: string) {
        const { count } = await this.prisma.inquiry.deleteMany({ where: { id } })
        if (count === 0) throw new NotFoundException('Consulta no encontrada')
        return { ok: true }
    }
}