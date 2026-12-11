import { adminFetch } from "@/features/actions/admin/admin-fetch"
import type { Paginated } from "@/lib/interfaces/admin/admin-pagination.interface"
import type { AdminSessionRow } from "@/lib/interfaces/admin/admin-session.interface"

type Params = { q: string; userId: string | null; page: number }

export function listAdminSessions(params: Params) {
    const qs = new URLSearchParams()
    if (params.q) qs.set("q", params.q)
    if (params.userId) qs.set("userId", params.userId)
    qs.set("page", String(params.page))

    return adminFetch<Paginated<AdminSessionRow>>(`/admin/sessions?${qs}`)
}