import { Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { CloudinaryService } from '../cloudinary/cloudinary.service'

const STALE_AFTER_MS = 24 * 60 * 60 * 1000

//? ----------- Limpieza de fotos huérfanas ------------------ 

@Injectable()
export class ImagesCleanupService {
    private readonly logger = new Logger(ImagesCleanupService.name)

    constructor(
        private readonly prisma: PrismaService,
        private readonly cloudinary: CloudinaryService,
    ) {}

    //- Fotos subidas hace más de 24 h que nunca se guardaron en una publicación ni en un perfil
    @Cron(CronExpression.EVERY_DAY_AT_4AM)
    async removeOrphans() {
        try {
            const stale = await this.cloudinary.findStaleUnattached(STALE_AFTER_MS)
            if (stale.length === 0) return

            //- Antes de borrar se consulta la base: una foto en uso NUNCA se borra, aunque conserve la etiqueta
            const [listingImages, sellersWithImages] = await Promise.all([
                this.prisma.listingImage.findMany({
                    where: { publicId: { in: stale } },
                    select: { publicId: true },
                }),
                this.prisma.seller.findMany({
                    where: {
                        OR: [
                            { logoPublicId: { in: stale } },
                            { bannerPublicId: { in: stale } },
                        ],
                    },
                    select: { logoPublicId: true, bannerPublicId: true },
                }),
            ])

            const inUseIds = new Set<string>(listingImages.map((image) => image.publicId))
            for (const seller of sellersWithImages) {
                if (seller.logoPublicId) inUseIds.add(seller.logoPublicId)
                if (seller.bannerPublicId) inUseIds.add(seller.bannerPublicId)
            }

            const orphans = stale.filter((id) => !inUseIds.has(id))
            const stillTagged = stale.filter((id) => inUseIds.has(id))

            await Promise.all([
                this.cloudinary.destroy(orphans),
                this.cloudinary.untag(stillTagged),
            ])

            this.logger.log(`Fotos huérfanas borradas: ${orphans.length} · en uso, sin etiqueta: ${stillTagged.length}`)
        } catch (error) {
            this.logger.error(`Limpieza de fotos: ${String(error)}`)
        }
    }
}