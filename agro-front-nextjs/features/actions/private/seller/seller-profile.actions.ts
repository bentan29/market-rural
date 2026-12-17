"use server"

import { revalidatePath, updateTag } from "next/cache"
import { authFetch } from "@/lib/auth/server-fetch"
import { extractMessage, readJson } from "@/lib/http/response"
import type { UploadedImage } from "@/features/actions/private/images/upload-image"
import type { SellerProfile } from "@/lib/types/seller.type"

export type SaveImagesResult =
    | { ok: true; data: SellerProfile }
    | { ok: false; status?: number; message: string }

//- undefined = no se toca · null = se quita · objeto = se reemplaza
export type SellerImagesInput = {
    logo?: UploadedImage | null
    banner?: UploadedImage | null
}

//- Solo viaja la prueba de subida (el backend no necesita el tamaño)
const proof = (image: UploadedImage | null | undefined) =>
    image ? { publicId: image.publicId, version: image.version, signature: image.signature } : image

//- Logo y/o banner del perfil
export async function saveSellerImagesAction(images: SellerImagesInput): Promise<SaveImagesResult> {
    try {
        const res = await authFetch("/seller/me/images", {
            method: "PATCH",
            body: JSON.stringify({
                ...(images.logo !== undefined && { logo: proof(images.logo) }),
                ...(images.banner !== undefined && { banner: proof(images.banner) }),
            }),
        })
        const body = await readJson<SellerProfile & { message?: string | string[] }>(res)

        if (!res.ok || !body) {
            return {
                ok: false,
                status: res.status,
                message:
                    res.status === 401
                        ? "Tu sesión venció. Ingresá de nuevo."
                        : (extractMessage(body) ?? "No pudimos guardar la imagen."),
            }
        }

        updateTag("listings")
        revalidatePath(`/agente/${body.slug}`)

        return { ok: true, data: body }
    } catch {
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}