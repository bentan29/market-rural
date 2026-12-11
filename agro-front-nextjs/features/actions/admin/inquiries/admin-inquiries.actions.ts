"use server"

import { revalidatePath } from "next/cache"
import { adminFetch } from "@/features/actions/admin/admin-fetch"

export async function deleteAdminInquiryAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/inquiries/${id}`, { method: "DELETE" })

    if (!result.ok) return { ok: false as const, message: result.message }

    revalidatePath("/admin/consultas")
    return { ok: true as const }
}