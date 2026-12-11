import { adminFetch } from "@/features/actions/admin/admin-fetch"
import type { AdminInquiryDetail, AdminInquiryRow } from "@/lib/interfaces/admin/admin-inquiry.interface"
import type { Paginated } from "@/lib/interfaces/admin/admin-pagination.interface"

type Params = {
    q: string
    filter: "all" | "unread" | "failed"
    listingId: string | null
    sellerId: string | null
    page: number
}

export function listAdminInquiries(params: Params) {
    const qs = new URLSearchParams()
    if (params.q) qs.set("q", params.q)
    if (params.filter !== "all") qs.set("filter", params.filter)
    if (params.listingId) qs.set("listingId", params.listingId)
    if (params.sellerId) qs.set("sellerId", params.sellerId)
    qs.set("page", String(params.page))

    return adminFetch<Paginated<AdminInquiryRow>>(`/admin/inquiries?${qs}`)
}

export function getAdminInquiry(id: string) {
    return adminFetch<AdminInquiryDetail>(`/admin/inquiries/${id}`)
}