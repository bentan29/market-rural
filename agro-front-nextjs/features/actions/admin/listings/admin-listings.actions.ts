"use server"

import { revalidatePath } from "next/cache"
import { adminFetch } from "../admin-fetch"
import { AdminListingStatus } from "@/lib/interfaces/admin/admin-listing.interface"

function refresh(id?: string) {
    revalidatePath("/admin")
    revalidatePath("/admin/publicaciones")
    if (id) revalidatePath(`/admin/publicaciones/${id}`)
}

//- Prueba de que la foto se subió de verdad a Cloudinary (la misma que manda el vendedor)
export type AdminNewImage = {
    publicId: string
    version: number
    signature: string
    width: number
    height: number
}

export type AdminListingUpdate = {
    title?: string
    description?: string | null
    price?: number | null
    location?: string
    country?: string
    year?: number
    hours?: number | null
    horsepower?: number | null
    condition?: "NEW" | "USED"
    //- Reemplaza todos los datos extra; {} los borra. Si no se manda, no se tocan
    specs?: Record<string, number | string | boolean>
    removeImageIds?: string[]
    newImages?: AdminNewImage[]
}

//- Datos firmados para subir directo a Cloudinary
export type AdminImageSignature = {
    cloudName: string
    apiKey: string
    timestamp: number
    folder: string
    tags: string
    allowed_formats: string
    transformation: string
    signature: string
}

export async function getAdminImageSignatureAction(id: string) {
    return adminFetch<AdminImageSignature>(`/admin/listings/${id}/images/signature`, { method: "POST" })
}

export async function updateAdminListingAction(id: string, body: AdminListingUpdate) {
    const result = await adminFetch<{ ok: true }>(`/admin/listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
    })
    if (result.ok) refresh(id)
    return result
}

export async function changeListingStatusAction(id: string, status: AdminListingStatus) {
    const result = await adminFetch<{ status: string }>(`/admin/listings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    })
    if (result.ok) refresh(id)
    return result
}

export async function featureListingAction(id: string) {
    const result = await adminFetch<{ featuredUntil: string }>(`/admin/listings/${id}/feature`, { method: "POST" })
    if (result.ok) refresh(id)
    return result
}

export async function unfeatureListingAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/listings/${id}/feature`, { method: "DELETE" })
    if (result.ok) refresh(id)
    return result
}

export async function deleteListingAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/listings/${id}`, { method: "DELETE" })
    if (result.ok) refresh()
    return result
}

export async function pauseSellerListingsAction(sellerId: string, userId: string) {
    const result = await adminFetch<{ paused: number }>(`/admin/listings/seller/${sellerId}/pause`, { method: "POST" })
    if (result.ok) {
        refresh()
        revalidatePath(`/admin/usuarios/${userId}`)
    }
    return result
}