"use server"

import { revalidatePath } from "next/cache"
import { adminFetch } from "../admin-fetch"

function refresh(id: string) {
    revalidatePath("/admin")
    revalidatePath("/admin/usuarios")
    revalidatePath(`/admin/usuarios/${id}`)
}


export async function updateAdminUserAction(
    id: string,
    body: { fullName?: string; email?: string },
) {
    const result = await adminFetch<{ ok: true }>(`/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
    })
    if (result.ok) refresh(id)
    return result
}


export async function setUserActiveAction(id: string, isActive: boolean) {
    const result = await adminFetch<{ isActive: boolean }>(`/admin/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
    })
    if (result.ok) refresh(id)
    return result
}


export async function verifyUserEmailAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/users/${id}/verify-email`, { method: "POST" })
    if (result.ok) refresh(id)
    return result
}


export async function revokeUserSessionsAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/users/${id}/revoke-sessions`, { method: "POST" })
    if (result.ok) refresh(id)
    return result
}


export async function resendUserVerificationAction(id: string) {
    return adminFetch<{ ok: true }>(`/admin/users/${id}/resend-verification`, { method: "POST" })
}


export async function removeSellerImageAction(userId: string, kind: "logo" | "banner") {
    const result = await adminFetch<{ ok: true }>(`/admin/users/${userId}/seller-images/${kind}`, {
        method: "DELETE",
    })
    if (result.ok) revalidatePath(`/admin/usuarios/${userId}`)
    return result
}