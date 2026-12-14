import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { ListingOperation, ListingStatus, Prisma, RentPeriod } from '@prisma/client'
import { FEATURED_NO_EXPIRY, MAX_LISTING_IMAGES } from 'src/common/constants/listing.constants'
import { isFeatured } from 'src/common/utils/listing.util'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { AdminListingsQueryDto, AdminListingsSort } from './dto/admin-listings-query.dto'
import { AdminUpdateListingDto } from './dto/admin-listing.dto'
import { CloudinaryService } from 'src/modules/cloudinary/cloudinary.service'
import { ListingImageInputDto } from 'src/modules/listings/dto/listing-image-input.dto'
import { sanitizeSpecs } from 'src/common/utils/specs.util'

const ORDER_BY: Record<AdminListingsSort, Prisma.ListingOrderByWithRelationInput[]> = {
    newest: [{ createdAt: 'desc' }],
    oldest: [{ createdAt: 'asc' }],
    price_asc: [{ price: 'asc' }, { createdAt: 'desc' }],
    price_desc: [{ price: 'desc' }, { createdAt: 'desc' }],
}

@Injectable()
export class AdminListingsService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly cloudinary: CloudinaryService,
    ) { }

    //? --- Listado con filtros
    async findAll(query: AdminListingsQueryDto) {
        const { q, status, operation, featured, seller, country, sort } = query
        const page = query.page ?? 1
        const limit = query.limit ?? 15
        const now = new Date()

        const filters: Prisma.ListingWhereInput[] = []

        if (q) {
            filters.push({
                OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { slug: { contains: q, mode: 'insensitive' } },
                    { seller: { displayName: { contains: q, mode: 'insensitive' } } },
                    { seller: { user: { email: { contains: q, mode: 'insensitive' } } } },
                ],
            })
        }
        if (status?.length) filters.push({ status: { in: status } })
        if (operation?.length) filters.push({ operation: { in: operation } })
        if (featured === 'yes') filters.push({ featuredUntil: { gt: now } })
        if (featured === 'no') filters.push({ OR: [{ featuredUntil: null }, { featuredUntil: { lte: now } }] })
        if (seller) filters.push({ sellerId: seller })
        if (country) filters.push({ country })

        const where: Prisma.ListingWhereInput = filters.length ? { AND: filters } : {}

        const [rows, total] = await Promise.all([
            this.prisma.listing.findMany({
                where,
                orderBy: ORDER_BY[sort ?? 'newest'],
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    operation: true,
                    rentPeriod: true,
                    condition: true,
                    price: true,
                    machineType: true,
                    year: true,
                    location: true,
                    country: true,
                    status: true,
                    featuredUntil: true,
                    createdAt: true,
                    images: { select: { publicId: true }, orderBy: { position: 'asc' }, take: 1 },
                    seller: {
                        select: {
                            id: true,
                            displayName: true,
                            slug: true,
                            deletedAt: true,
                            user: { select: { email: true } },
                        },
                    },
                    _count: { select: { favorites: true, inquiry: true } },
                },
            }),
            this.prisma.listing.count({ where }),
        ])

        return {
            items: rows.map(({ featuredUntil, price, images, seller, _count, ...listing }) => ({
                ...listing,
                price: Number(price),
                featured: isFeatured(featuredUntil, now),
                coverImageId: images[0]?.publicId ?? null,
                seller: {
                    id: seller.id,
                    displayName: seller.displayName,
                    slug: seller.slug,
                    deletedAt: seller.deletedAt,
                    email: seller.user.email,
                },
                counts: { favorites: _count.favorites, inquiries: _count.inquiry },
            })),
            total,
            page,
            totalPages: Math.ceil(total / limit),
        }
    }

    //? --- Detalle
    async findOne(id: string) {
        const now = new Date()

        const listing = await this.prisma.listing.findUnique({
            where: { id },
            select: {
                id: true, slug: true, title: true, operation: true, rentPeriod: true,
                condition: true, price: true, machineType: true, year: true, hours: true,
                horsepower: true, specs: true, location: true, country: true, description: true,
                status: true, featuredUntil: true, createdAt: true, updatedAt: true,
                images: {
                    select: { id: true, publicId: true, width: true, height: true },
                    orderBy: { position: 'asc' },
                },
                seller: {
                    select: {
                        id: true,
                        userId: true,
                        displayName: true,
                        slug: true,
                        deletedAt: true,
                        user: { select: { email: true } },
                    },
                },
                _count: { select: { favorites: true, inquiry: true } },
            },
        })
        if (!listing) throw new NotFoundException('Publicación no encontrada')

        const { featuredUntil, price, seller, _count, ...rest } = listing
        const featured = isFeatured(featuredUntil, now)

        return {
            ...rest,
            price: Number(price),
            featured,
            featuredUntil: featured ? featuredUntil : null,
            seller: {
                id: seller.id,
                userId: seller.userId,
                displayName: seller.displayName,
                slug: seller.slug,
                deletedAt: seller.deletedAt,
                email: seller.user.email,
            },
            counts: { favorites: _count.favorites, inquiries: _count.inquiry },
        }
    }

    //? --- Firma para subir fotos a la carpeta del vendedor dueño de la publicación
    async imageSignature(id: string) {
        const listing = await this.prisma.listing.findUnique({
            where: { id },
            select: { sellerId: true },
        })
        if (!listing) throw new NotFoundException('Publicación no encontrada')

        return this.cloudinary.signUpload(listing.sellerId)
    }

    //? --- Editar datos, quitar fotos y agregar fotos nuevas
    async update(id: string, dto: AdminUpdateListingDto) {
        const { removeImageIds = [], newImages = [], specs, ...fields } = dto

        //- Si vienen datos extra, reemplazan a los anteriores (vacío = se borran). Si no vienen, no se tocan
        const cleanSpecs = specs === undefined ? undefined : sanitizeSpecs(specs)

        const current = await this.prisma.listing.findUnique({
            where: { id },
            select: {
                sellerId: true,
                operation: true,
                rentPeriod: true,
                images: { select: { id: true, publicId: true, position: true } },
            },
        })
        if (!current) throw new NotFoundException('Publicación no encontrada')

        const toRemove = current.images.filter((image) => removeImageIds.includes(image.id))
        if (toRemove.length !== new Set(removeImageIds).size) {
            throw new BadRequestException('Alguna foto a quitar no pertenece a esta publicación')
        }

        //- Mismo tope de fotos que para el vendedor
        if (current.images.length - toRemove.length + newImages.length > MAX_LISTING_IMAGES) {
            throw new BadRequestException(`Una publicación puede tener hasta ${MAX_LISTING_IMAGES} fotos`)
        }
        this.assertValidImages(current.sellerId, newImages)

        //- En alquiler hace falta el período: se valida sobre el estado final
        const operation = fields.operation ?? current.operation
        let rentPeriod: RentPeriod | null = null
        if (operation === ListingOperation.RENT) {
            rentPeriod = fields.rentPeriod ?? current.rentPeriod
            if (!rentPeriod) throw new BadRequestException('Falta el período de alquiler')
        }

        //- Las fotos nuevas se agregan después de las que ya había
        const nextPosition = current.images.reduce((max, image) => Math.max(max, image.position), -1) + 1

        try {
            //- El slug no cambia aunque cambie el título: los enlaces ya compartidos siguen funcionando
            await this.prisma.$transaction(async (tx) => {
                if (toRemove.length > 0) {
                    await tx.listingImage.deleteMany({
                        where: { id: { in: toRemove.map((image) => image.id) }, listingId: id },
                    })
                }
                await tx.listing.update({
                    where: { id },
                    data: {
                        ...fields,
                        operation,
                        rentPeriod,
                        ...(specs !== undefined && { specs: cleanSpecs ?? Prisma.DbNull }),
                        ...(newImages.length > 0 && {
                            images: {
                                create: newImages.map((image, i) => ({
                                    publicId: image.publicId,
                                    width: image.width,
                                    height: image.height,
                                    position: nextPosition + i,
                                })),
                            },
                        }),
                    },
                })
            })

            //- Fuera de la transacción: si Cloudinary falla, el cambio no se pierde (queda en el log)
            await Promise.all([
                this.cloudinary.destroy(toRemove.map((image) => image.publicId)),
                this.cloudinary.untag(newImages.map((image) => image.publicId)),
            ])
        } catch (error) {
            if (this.isUniqueViolation(error)) throw new ConflictException('Una de las fotos ya está en uso')
            throw error
        }

        return { ok: true }
    }

    //? --- Cambiar el estado (el admin puede pasar de cualquiera a cualquiera)
    async changeStatus(id: string, target: ListingStatus) {
        const listing = await this.prisma.listing.findUnique({
            where: { id },
            select: { status: true, operation: true },
        })
        if (!listing) throw new NotFoundException('Publicación no encontrada')

        if (listing.status === target) return { status: target }

        if (target === ListingStatus.SOLD && listing.operation !== ListingOperation.SALE) {
            throw new BadRequestException('Solo una publicación de venta puede marcarse como vendida')
        }
        if (target === ListingStatus.RENTED && listing.operation !== ListingOperation.RENT) {
            throw new BadRequestException('Solo una publicación de alquiler puede marcarse como alquilada')
        }

        const { count } = await this.prisma.listing.updateMany({
            where: { id, status: listing.status },
            data: {
                status: target,
                //- Solo las publicadas pueden estar destacadas
                ...(target !== ListingStatus.PUBLISHED ? { featuredUntil: null } : {}),
            },
        })
        if (count === 0) throw new ConflictException('La publicación cambió mientras tanto. Recargá e intentá de nuevo.')

        return { status: target }
    }

    //? --- Destacar (sin tope del plan: el admin decide). Dura hasta que venza la suscripción
    async feature(id: string) {
        const now = new Date()

        const listing = await this.prisma.listing.findUnique({
            where: { id },
            select: { status: true, sellerId: true },
        })
        if (!listing) throw new NotFoundException('Publicación no encontrada')
        if (listing.status !== ListingStatus.PUBLISHED) {
            throw new BadRequestException('Solo se pueden destacar publicaciones publicadas')
        }

        const sub = await this.prisma.subscription.findUnique({
            where: { sellerId: listing.sellerId },
            select: { expiresAt: true },
        })

        const featuredUntil = sub?.expiresAt && sub.expiresAt > now ? sub.expiresAt : FEATURED_NO_EXPIRY

        await this.prisma.listing.update({ where: { id }, data: { featuredUntil } })
        return { featuredUntil }
    }

    //? --- Quitar el destacado
    async unfeature(id: string) {
        const { count } = await this.prisma.listing.updateMany({
            where: { id },
            data: { featuredUntil: null },
        })
        if (count === 0) throw new NotFoundException('Publicación no encontrada')
        return { ok: true }
    }

    //? --- Eliminar definitivamente (también sus favoritos, consultas y fotos)
    async remove(id: string) {
        const listing = await this.prisma.listing.findUnique({
            where: { id },
            select: { images: { select: { publicId: true } } },
        })
        if (!listing) throw new NotFoundException('Publicación no encontrada')

        try {
            await this.prisma.listing.delete({ where: { id } })
        } catch (error) {
            //- Otro admin la borró justo antes
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
                throw new NotFoundException('Publicación no encontrada')
            }
            throw error
        }

        await this.cloudinary.destroy(listing.images.map((image) => image.publicId))
        return { ok: true }
    }

    //? --- Pausar todas las publicadas de un vendedor (por ejemplo, después de bloquearlo)
    async pauseBySeller(sellerId: string) {
        const { count } = await this.prisma.listing.updateMany({
            where: { sellerId, status: ListingStatus.PUBLISHED },
            data: { status: ListingStatus.PAUSED, featuredUntil: null },
        })
        return { paused: count }
    }

    //- Las fotos tienen que ser de la carpeta del vendedor dueño y no repetirse
    private assertValidImages(sellerId: string, images: ListingImageInputDto[]) {
        if (new Set(images.map((image) => image.publicId)).size !== images.length) {
            throw new BadRequestException('Hay fotos repetidas')
        }
        for (const image of images) {
            if (!this.cloudinary.isValidUpload(sellerId, image)) {
                throw new BadRequestException('Una de las fotos no es válida. Volvé a subirla.')
            }
        }
    }

    private isUniqueViolation(error: unknown) {
        return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
    }
}