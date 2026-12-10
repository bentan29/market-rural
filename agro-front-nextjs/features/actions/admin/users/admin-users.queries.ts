import { AdminDashboard, AdminUserDetail, AdminUsersResponse } from "@/lib/interfaces/admin/admin.interface"
import { adminFetch } from "../admin-fetch"


export type AdminUsersFilters = {
    q: string
    role: string[]
    status: string | null
    verified: string | null
    sort: string
    page: number
}

export function getAdminDashboard() {
    return adminFetch<AdminDashboard>("/admin/dashboard")
}

export function getAdminUsers(filters: AdminUsersFilters) {
    const params = new URLSearchParams()
    if (filters.q) params.set("q", filters.q)
    filters.role.forEach((r) => params.append("role", r))
    if (filters.status) params.set("status", filters.status)
    if (filters.verified) params.set("verified", filters.verified)
    params.set("sort", filters.sort)
    params.set("page", String(filters.page))
    params.set("limit", "15")

    return adminFetch<AdminUsersResponse>(`/admin/users?${params.toString()}`)
}

export function getAdminUser(id: string) {
    return adminFetch<AdminUserDetail>(`/admin/users/${id}`)
}