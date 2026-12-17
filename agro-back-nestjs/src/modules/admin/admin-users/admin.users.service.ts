import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { SessionService } from '../../session/session.service'
import { AdminUsersQueryDto } from './dto/admin-users-query.dto'
import { UpdateAdminUserDto } from './dto/update-admin-user.dto'
import { EmailVerificationService } from 'src/modules/auth/email-verification/email-verification.service'
import { CloudinaryService } from 'src/modules/cloudinary/cloudinary.service'

@Injectable()
export class AdminUsersService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly sessions: SessionService,
        private readonly emailVerification: EmailVerificationService,
        private readonly cloudinary: CloudinaryService,
    ) { }


    //? --- Listado de todos los usuarios con filtros
    async findAll(query: AdminUsersQueryDto) {

        const { q, role, status, verified, sort } = query
        const page = query.page ?? 1
        const limit = query.limit ?? 15

        const filters: Prisma.UserWhereInput[] = []

        if (q) {
            filters.push({
                OR: [
                    { email: { contains: q, mode: 'insensitive' } },
                    { fullName: { contains: q, mode: 'insensitive' } },
                    { seller: { displayName: { contains: q, mode: 'insensitive' } } },
                ],
            })
        }
        if (role?.length) filters.push({ role: { in: role } })
        if (status) filters.push({ isActive: status === 'active' })
        if (verified) filters.push({ emailVerifiedAt: verified === 'verified' ? { not: null } : null })

        const where: Prisma.UserWhereInput = filters.length ? { AND: filters } : {}

        const [rows, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                orderBy: { createdAt: sort === 'oldest' ? 'asc' : 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    isActive: true,
                    emailVerifiedAt: true,
                    googleId: true,
                    createdAt: true,
                    seller: {
                        select: {
                            displayName: true,
                            slug: true,
                            deletedAt: true,
                            _count: { select: { listings: true } },
                            subscription: {
                                select: { status: true, plan: { select: { name: true } } },
                            },
                        },
                    },
                },
            }),
            this.prisma.user.count({ where }),
        ])

        return {
            items: rows.map(({ emailVerifiedAt, googleId, seller, ...user }) => ({
                ...user,
                emailVerified: !!emailVerifiedAt,
                hasGoogle: !!googleId,
                seller: seller
                    ? {
                        displayName: seller.displayName,
                        slug: seller.slug,
                        deletedAt: seller.deletedAt,
                        listings: seller._count.listings,
                        plan: seller.subscription?.plan.name ?? null,
                        subscriptionStatus: seller.subscription?.status ?? null,
                    }
                    : null,
            })),
            total,
            page,
            totalPages: Math.ceil(total / limit),
        }
    }

    //? --- Detalle de cada usuario
    async findOne(id: string, adminId: string) {
        const [user, sessions] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    isActive: true,
                    emailVerifiedAt: true,
                    googleId: true,
                    password: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: { select: { favorites: true, inquiries: true } },
                    seller: {
                        select: {
                            id: true,
                            displayName: true,
                            slug: true,
                            country: true,
                            location: true,
                            whatsapp: true,
                            logoPublicId: true,
                            bannerPublicId: true,
                            deletedAt: true,
                            _count: { select: { listings: true } },
                            subscription: {
                                select: {
                                    status: true,
                                    startedAt: true,
                                    expiresAt: true,
                                    isComplimentary: true,
                                    plan: { select: { name: true } },
                                },
                            },
                        },
                    },
                },
            }),
            this.sessions.findAllActive(id),
        ])
        if (!user) throw new NotFoundException('Usuario no encontrado')

        const { password, googleId, emailVerifiedAt, _count, seller, ...rest } = user

        return {
            ...rest,
            emailVerifiedAt,
            emailVerified: !!emailVerifiedAt,
            hasGoogle: !!googleId,
            hasPassword: !!password,
            isSelf: id === adminId,
            counts: { favorites: _count.favorites, inquiries: _count.inquiries },
            seller: seller
                ? {
                    id: seller.id,
                    displayName: seller.displayName,
                    slug: seller.slug,
                    country: seller.country,
                    location: seller.location,
                    whatsapp: seller.whatsapp,
                    logoPublicId: seller.logoPublicId,
                    bannerPublicId: seller.bannerPublicId,
                    deletedAt: seller.deletedAt,
                    listings: seller._count.listings,
                    subscription: seller.subscription
                        ? {
                            status: seller.subscription.status,
                            startedAt: seller.subscription.startedAt,
                            expiresAt: seller.subscription.expiresAt,
                            isComplimentary: seller.subscription.isComplimentary,
                            plan: seller.subscription.plan.name,
                        }
                        : null,
                }
                : null,
            sessions,
        }
    }


    //? --- Editar nombre y email (el rol no se toca desde el panel)
    async update(id: string, dto: UpdateAdminUserDto) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: { email: true, googleId: true },
        })
        if (!user) throw new NotFoundException('Usuario no encontrado')

        const emailChanged = dto.email !== undefined && dto.email !== user.email

        if (emailChanged && user.googleId) {
            throw new BadRequestException('La cuenta usa Google: el email no se puede cambiar')
        }

        try {
            await this.prisma.user.update({
                where: { id },
                data: {
                    ...(dto.fullName !== undefined && { fullName: dto.fullName }),
                    //- Email nuevo = sin verificar
                    ...(emailChanged && { email: dto.email, emailVerifiedAt: null }),
                },
            })
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('Ese email ya está registrado')
            }
            throw error
        }

        //- Con otro email, las sesiones abiertas quedan viejas
        if (emailChanged) await this.sessions.revokeAll(id)

        return { ok: true }
    }


    //? --- Bloquear / reactivar usuario
    async setActive(adminId: string, id: string, isActive: boolean) {
        if (!isActive && id === adminId) throw new BadRequestException('No podés bloquearte a vos mismo')

        const { count } = await this.prisma.user.updateMany({ where: { id }, data: { isActive } })
        if (count === 0) throw new NotFoundException('Usuario no encontrado')

        //- Bloqueado = fuera de todos los dispositivos
        if (!isActive) await this.sessions.revokeAll(id)

        return { isActive }
    }


    //? --- Validar el email a mano de un usuario
    async verifyEmail(id: string) {
        const user = await this.prisma.user.findUnique({ where: { id }, select: { emailVerifiedAt: true } })
        if (!user) throw new NotFoundException('Usuario no encontrado')
        if (user.emailVerifiedAt) return { ok: true }

        await this.prisma.user.update({ where: { id }, data: { emailVerifiedAt: new Date() } })
        return { ok: true }
    }


    //? --- Reenviar el correo de verificación
    async resendVerification(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: { id: true, emailVerifiedAt: true, isActive: true },
        })
        if (!user) throw new NotFoundException('Usuario no encontrado')
        if (user.emailVerifiedAt) throw new BadRequestException('El email ya está verificado')
        if (!user.isActive) throw new BadRequestException('El usuario está bloqueado')

        await this.emailVerification.enqueue(user.id)
        return { ok: true }
    }


    //? --- Cerrar todas sus sesiones del usuario
    async revokeSessions(id: string) {
        const exists = await this.prisma.user.findUnique({ where: { id }, select: { id: true } })
        if (!exists) throw new NotFoundException('Usuario no encontrado')

        await this.sessions.revokeAll(id)
        return { ok: true }
    }


    //? --- Moderación: quitar el logo o el banner de un vendedor
    async removeSellerImage(userId: string, kind: 'logo' | 'banner') {
        const seller = await this.prisma.seller.findUnique({
            where: { userId },
            select: { id: true, logoPublicId: true, bannerPublicId: true },
        })
        if (!seller) throw new NotFoundException('El usuario no es vendedor')

        const publicId = kind === 'logo' ? seller.logoPublicId : seller.bannerPublicId
        if (!publicId) return { ok: true }

        await this.prisma.seller.update({
            where: { id: seller.id },
            data: kind === 'logo' ? { logoPublicId: null } : { bannerPublicId: null },
        })

        //- Fuera de la base: si Cloudinary falla, el cambio no se pierde (el error queda en el log)
        await this.cloudinary.destroy([publicId])
        return { ok: true }
    }
}