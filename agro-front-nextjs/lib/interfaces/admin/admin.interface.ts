export type AdminRole = "USER" | "SELLER" | "ADMIN"

export type AdminUserRow = {
    id: string
    fullName: string | null
    email: string
    role: AdminRole
    isActive: boolean
    emailVerified: boolean
    hasGoogle: boolean
    createdAt: string
    seller: {
        displayName: string
        slug: string
        deletedAt: string | null
        listings: number
        plan: string | null
        subscriptionStatus: string | null
    } | null
}

export type AdminUsersResponse = {
    items: AdminUserRow[]
    total: number
    page: number
    totalPages: number
}

export type AdminUserDetail = {
    id: string
    fullName: string | null
    email: string
    role: AdminRole
    isActive: boolean
    emailVerified: boolean
    emailVerifiedAt: string | null
    hasGoogle: boolean
    hasPassword: boolean
    isSelf: boolean
    createdAt: string
    updatedAt: string
    counts: { favorites: number; inquiries: number }
    seller: {
        id: string
        displayName: string
        slug: string
        country: string
        location: string
        whatsapp: string | null
        logoPublicId: string | null
        bannerPublicId: string | null
        deletedAt: string | null
        listings: number
        subscription: {
            status: string
            startedAt: string
            expiresAt: string | null
            isComplimentary: boolean
            plan: string
        } | null
    } | null
    sessions: {
        id: string
        userAgent: string | null
        ipAddress: string | null
        createdAt: string
        rotatedAt: string | null
    }[]
}

export type AdminDashboard = {
    users: {
        total: number
        byRole: Record<AdminRole, number>
        unverified: number
        blocked: number
        new7: number
        new30: number
    }
    sellers: { active: number; deleted: number }
    listings: {
        total: number
        byStatus: Record<"DRAFT" | "PUBLISHED" | "PAUSED" | "SOLD" | "RENTED" | "EXPIRED", number>
        featured: number
    }
    subscriptions: {
        byStatus: Record<"ACTIVE" | "EXPIRED" | "CANCELLED" | "PAST_DUE", number>
        expiringSoon: number
    }
    inquiries: { total: number; last7: number }
}