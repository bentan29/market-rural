"use server"

import { revalidatePath } from "next/cache"
import { adminFetch } from "@/features/actions/admin/admin-fetch"

export async function revokeAdminSessionAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/sessions/${id}/revoke`, { method: "POST" })

    if (!result.ok) return { ok: false as const, message: result.message }

    revalidatePath("/admin/sesiones")
    return { ok: true as const }
}