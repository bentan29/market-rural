export type AdminSubscriptionStatus = "ACTIVE" | "EXPIRED" | "CANCELLED" | "PAST_DUE"

export const SUBSCRIPTION_STATUS_LABEL: Record<AdminSubscriptionStatus, string> = {
    ACTIVE: "Activa",
    EXPIRED: "Vencida",
    CANCELLED: "Cancelada",
    PAST_DUE: "Impaga",
}

export type AdminPlan = {
    id: string
    name: string
    price: number
    maxListings: number
    maxFeatured: number
    features: string[]
    isActive: boolean
    subscriptions: number
    allowsBanner: boolean
    createdAt: string
}

export type AdminSubscriptionRow = {
    id: string
    status: AdminSubscriptionStatus
    startedAt: string
    expiresAt: string | null
    isComplimentary: boolean
    cancelledAt: string | null
    inForce: boolean
    plan: { id: string; name: string }
    seller: {
        id: string
        userId: string
        displayName: string
        deletedAt: string | null
        email: string
    }
}

export type AdminSubscriptionsResponse = {
    items: AdminSubscriptionRow[]
    total: number
    page: number
    totalPages: number
}

export type AdminSubscriptionDetail = Omit<AdminSubscriptionRow, "plan"> & {
    plan: { id: string; name: string; price: number; maxListings: number; maxFeatured: number }
    usage: {
        listings: { used: number; max: number }
        featured: { used: number; max: number }
    }
}