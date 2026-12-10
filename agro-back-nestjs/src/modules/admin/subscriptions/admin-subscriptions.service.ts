import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma, Role, SubscriptionStatus } from '@prisma/client'
import { FEATURED_NO_EXPIRY } from 'src/common/constants/listing.constants'
import { isSubscriptionActive } from 'src/common/utils/suscription.util'
import { PrismaService } from 'src/core/prisma/prisma.module'
import {
    AdminSubscriptionsQueryDto,
    ReactivateSubscriptionDto,
    UpdateSubscriptionDto,
} from './dto/admin-subscriptions.dto'
import { SubscriptionService } from 'src/modules/subscription/subscription.service'

const DAY_MS = 86_400_000

//- undefined = no se toca · null = sin vencimiento · fecha = tiene que ser futura
function parseExpiry(value: string | null | undefined): Date | null | undefined {
    if (value === undefined) return undefined
    if (value === null) return null

    const date = new Date(value)
    if (Number.isNaN(date.getTime()) || date <= new Date()) {
        throw new BadRequestException('La fecha de vencimiento tiene que ser futura')
    }
    return date
}

@Injectable()
export class AdminSubscriptionsService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly subscriptions: SubscriptionService,
    ) { }

    //? --- Listado con filtros
    async findAll(query: AdminSubscriptionsQueryDto) {
        const { q, status, complimentary, expiring, sort } = query
        const page = query.page ?? 1
        const limit = query.limit ?? 15
        const now = new Date()

        const filters: Prisma.SubscriptionWhereInput[] = []

        if (q) {
            filters.push({
                OR: [
                    { seller: { displayName: { contains: q, mode: 'insensitive' } } },
                    { seller: { user: { email: { contains: q, mode: 'insensitive' } } } },
                ],
            })
        }
        if (status?.length) filters.push({ status: { in: status } })
        if (complimentary) filters.push({ isComplimentary: complimentary === 'yes' })
        if (expiring) {
            filters.push({
                status: SubscriptionStatus.ACTIVE,
                expiresAt: { gt: now, lte: new Date(now.getTime() + 7 * DAY_MS) },
            })
        }

        const where: Prisma.SubscriptionWhereInput = filters.length ? { AND: filters } : {}

        const orderBy: Prisma.SubscriptionOrderByWithRelationInput[] =
            sort === 'expires_asc'
                ? [{ expiresAt: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }]
                : [{ createdAt: 'desc' }]

        const [rows, total] = await Promise.all([
            this.prisma.subscription.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    status: true,
                    startedAt: true,
                    expiresAt: true,
                    isComplimentary: true,
                    cancelledAt: true,
                    plan: { select: { id: true, name: true } },
                    seller: {
                        select: {
                            id: true,
                            userId: true,
                            displayName: true,
                            deletedAt: true,
                            user: { select: { email: true } },
                        },
                    },
                },
            }),
            this.prisma.subscription.count({ where }),
        ])

        return {
            items: rows.map(({ seller, ...sub }) => ({
                ...sub,
                inForce: isSubscriptionActive(sub),
                seller: {
                    id: seller.id,
                    userId: seller.userId,
                    displayName: seller.displayName,
                    deletedAt: seller.deletedAt,
                    email: seller.user.email,
                },
            })),
            total,
            page,
            totalPages: Math.ceil(total / limit),
        }
    }

    //? --- Detalle (con el uso del plan)
    async findOne(id: string) {
        const now = new Date()

        const sub = await this.prisma.subscription.findUnique({
            where: { id },
            select: {
                id: true,
                status: true,
                startedAt: true,
                expiresAt: true,
                isComplimentary: true,
                cancelledAt: true,
                plan: { select: { id: true, name: true, price: true, maxListings: true, maxFeatured: true } },
                seller: {
                    select: {
                        id: true,
                        userId: true,
                        displayName: true,
                        deletedAt: true,
                        user: { select: { email: true } },
                    },
                },
            },
        })
        if (!sub) throw new NotFoundException('Suscripción no encontrada')

        const [listings, featured] = await Promise.all([
            this.prisma.listing.count({ where: { sellerId: sub.seller.id } }),
            this.prisma.listing.count({ where: { sellerId: sub.seller.id, featuredUntil: { gt: now } } }),
        ])

        const { seller, plan, ...rest } = sub

        return {
            ...rest,
            inForce: isSubscriptionActive(rest),
            plan: { ...plan, price: Number(plan.price) },
            seller: {
                id: seller.id,
                userId: seller.userId,
                displayName: seller.displayName,
                deletedAt: seller.deletedAt,
                email: seller.user.email,
            },
            usage: {
                listings: { used: listings, max: plan.maxListings },
                featured: { used: featured, max: plan.maxFeatured },
            },
        }
    }

    //? --- Cambiar plan, vencimiento o cortesía
    async update(id: string, dto: UpdateSubscriptionDto) {
        const sub = await this.prisma.subscription.findUnique({
            where: { id },
            select: { sellerId: true, status: true },
        })
        if (!sub) throw new NotFoundException('Suscripción no encontrada')

        if (sub.status === SubscriptionStatus.CANCELLED) {
            throw new BadRequestException('Está cancelada: reactivala primero')
        }

        const expiresAt = parseExpiry(dto.expiresAt)
        const data: Prisma.SubscriptionUncheckedUpdateInput = {}

        if (dto.planId) {
            const plan = await this.prisma.plan.findUnique({ where: { id: dto.planId }, select: { id: true } })
            if (!plan) throw new NotFoundException('Plan no encontrado')
            data.planId = dto.planId
        }
        if (dto.isComplimentary !== undefined) data.isComplimentary = dto.isComplimentary
        if (expiresAt !== undefined) {
            data.expiresAt = expiresAt
            //- Extender una vencida o impaga la deja activa
            if (sub.status !== SubscriptionStatus.ACTIVE) data.status = SubscriptionStatus.ACTIVE
        }

        if (Object.keys(data).length === 0) return { ok: true }

        await this.prisma.$transaction(async (tx) => {
            await tx.subscription.update({ where: { id }, data })

            //- Las destacadas duran hasta que venza la suscripción: siguen el nuevo vencimiento
            if (expiresAt !== undefined) {
                await tx.listing.updateMany({
                    where: { sellerId: sub.sellerId, featuredUntil: { gt: new Date() } },
                    data: { featuredUntil: expiresAt ?? FEATURED_NO_EXPIRY },
                })
            }
        })

        return { ok: true }
    }

    //? --- Cancelar: igual que cuando lo hace el vendedor (baja del vendedor, rol a USER, sin destacadas)
    async cancel(id: string) {
        const sub = await this.prisma.subscription.findUnique({ where: { id }, select: { sellerId: true } })
        if (!sub) throw new NotFoundException('Suscripción no encontrada')

        return this.subscriptions.cancelSuscription(sub.sellerId)
    }

    //? --- Reactivar una cancelada
    async reactivate(id: string, dto: ReactivateSubscriptionDto) {
        const sub = await this.prisma.subscription.findUnique({
            where: { id },
            select: {
                status: true,
                expiresAt: true,
                seller: { select: { id: true, userId: true } },
            },
        })
        if (!sub) throw new NotFoundException('Suscripción no encontrada')
        if (sub.status !== SubscriptionStatus.CANCELLED) {
            throw new BadRequestException('Solo se reactivan las suscripciones canceladas')
        }

        //- Sin fecha nueva se conserva la anterior, siempre que siga en el futuro
        const requested = parseExpiry(dto.expiresAt)
        const expiresAt = requested === undefined ? sub.expiresAt : requested
        if (expiresAt && expiresAt <= new Date()) {
            throw new BadRequestException('Elegí una fecha de vencimiento futura')
        }

        await this.prisma.$transaction([
            this.prisma.seller.update({ where: { id: sub.seller.id }, data: { deletedAt: null } }),
            this.prisma.subscription.update({
                where: { id },
                data: { status: SubscriptionStatus.ACTIVE, cancelledAt: null, expiresAt },
            }),
            //- Solo vuelve a SELLER quien estaba como USER (nunca se toca a un admin)
            this.prisma.user.updateMany({
                where: { id: sub.seller.userId, role: Role.USER },
                data: { role: Role.SELLER },
            }),
        ])

        return { ok: true }
    }
}