import { AdminListingDetail, AdminListingsResponse } from "@/lib/interfaces/admin/admin-listing.interface"
import { adminFetch } from "../admin-fetch"

export type AdminListingsFilters = {
    q: string
    status: string[]
    operation: string | null
    featured: string | null
    seller: string | null
    sort: string
    page: number
}

export function getAdminListings(filters: AdminListingsFilters) {
    const params = new URLSearchParams()
    if (filters.q) params.set("q", filters.q)
    filters.status.forEach((s) => params.append("status", s))
    if (filters.operation) params.set("operation", filters.operation)
    if (filters.featured) params.set("featured", filters.featured)
    if (filters.seller) params.set("seller", filters.seller)
    params.set("sort", filters.sort)
    params.set("page", String(filters.page))
    params.set("limit", "15")

    return adminFetch<AdminListingsResponse>(`/admin/listings?${params.toString()}`)
}

export function getAdminListing(id: string) {
    return adminFetch<AdminListingDetail>(`/admin/listings/${id}`)
}