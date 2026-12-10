import { Injectable } from '@nestjs/common'
import { ListingStatus, Role, SubscriptionStatus } from '@prisma/client'
import { PrismaService } from 'src/core/prisma/prisma.module'

//- Convierte las filas de un groupBy en { CLAVE: cantidad } con todas las claves presentes (las que faltan, en 0)
function toRecord<K extends string>(keys: readonly K[], rows: { key: K; count: number }[]) {
    const out = Object.fromEntries(keys.map((key) => [key, 0])) as Record<K, number>
    for (const row of rows) out[row.key] = row.count
    return out
}

const DAY_MS = 86_400_000

@Injectable()
export class AdminDashboardService {

    constructor(private readonly prisma: PrismaService) { }

    async getStats() {
        const now = new Date()
        const ago = (days: number) => new Date(now.getTime() - days * DAY_MS)
        const soon = new Date(now.getTime() + 7 * DAY_MS)

        const [
            usersTotal, usersByRole, unverified, blocked, new7, new30,
            sellersActive, sellersDeleted,
            listingsByStatus, featured,
            subsByStatus, expiringSoon,
            inquiriesTotal, inquiries7,
        ] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
            this.prisma.user.count({ where: { emailVerifiedAt: null } }),
            this.prisma.user.count({ where: { isActive: false } }),
            this.prisma.user.count({ where: { createdAt: { gte: ago(7) } } }),
            this.prisma.user.count({ where: { createdAt: { gte: ago(30) } } }),

            this.prisma.seller.count({ where: { deletedAt: null } }),
            this.prisma.seller.count({ where: { deletedAt: { not: null } } }),

            this.prisma.listing.groupBy({ by: ['status'], _count: { _all: true } }),
            this.prisma.listing.count({ where: { featuredUntil: { gt: now } } }),

            this.prisma.subscription.groupBy({ by: ['status'], _count: { _all: true } }),
            this.prisma.subscription.count({
                where: { status: SubscriptionStatus.ACTIVE, expiresAt: { gt: now, lte: soon } },
            }),

            this.prisma.inquiry.count(),
            this.prisma.inquiry.count({ where: { createdAt: { gte: ago(7) } } }),
        ])

        const listingsByStatusMap = toRecord(
            Object.values(ListingStatus),
            listingsByStatus.map((r) => ({ key: r.status, count: r._count._all })),
        )

        return {
            users: {
                total: usersTotal,
                byRole: toRecord(
                    Object.values(Role),
                    usersByRole.map((r) => ({ key: r.role, count: r._count._all })),
                ),
                unverified,
                blocked,
                new7,
                new30,
            },
            sellers: { active: sellersActive, deleted: sellersDeleted },
            listings: {
                total: Object.values(listingsByStatusMap).reduce((a, b) => a + b, 0),
                byStatus: listingsByStatusMap,
                featured,
            },
            subscriptions: {
                byStatus: toRecord(
                    Object.values(SubscriptionStatus),
                    subsByStatus.map((r) => ({ key: r.status, count: r._count._all })),
                ),
                expiringSoon,
            },
            inquiries: { total: inquiriesTotal, last7: inquiries7 },
        }
    }
}