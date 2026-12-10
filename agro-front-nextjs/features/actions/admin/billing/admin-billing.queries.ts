import { AdminPlan, AdminSubscriptionDetail, AdminSubscriptionsResponse } from "@/lib/interfaces/admin/admin-billing.interface"
import { adminFetch } from "../admin-fetch"


export type AdminSubscriptionsFilters = {
    q: string
    status: string[]
    complimentary: string | null
    expiring: string | null
    sort: string
    page: number
}

export function getAdminPlans() {
    return adminFetch<AdminPlan[]>("/admin/plans")
}

export function getAdminSubscriptions(filters: AdminSubscriptionsFilters) {
    const params = new URLSearchParams()
    if (filters.q) params.set("q", filters.q)
    filters.status.forEach((s) => params.append("status", s))
    if (filters.complimentary) params.set("complimentary", filters.complimentary)
    if (filters.expiring) params.set("expiring", filters.expiring)
    params.set("sort", filters.sort)
    params.set("page", String(filters.page))
    params.set("limit", "15")

    return adminFetch<AdminSubscriptionsResponse>(`/admin/subscriptions?${params.toString()}`)
}

export function getAdminSubscription(id: string) {
    return adminFetch<AdminSubscriptionDetail>(`/admin/subscriptions/${id}`)
}