"use server"

import { updateTag } from "next/cache"
import { authFetch } from "@/lib/auth/server-fetch"
import { extractMessage, readJson } from "@/lib/http/response"
import type { SellerValues } from "@/features/schemas/seller/register-seller.schema"

export type UpdateSellerResult =
    | { ok: true; slug: string }
    | { ok: false; status?: number; message: string }

export async function updateSellerAction(values: SellerValues): Promise<UpdateSellerResult> {
    try {
        const res = await authFetch("/seller/me", {
            method: "PATCH",
            body: JSON.stringify(values),
        })
        const body = await readJson<{ slug?: string; message?: string | string[] }>(res)

        if (!res.ok) {
            return {
                ok: false,
                status: res.status,
                message:
                    res.status === 401
                        ? "Tu sesión venció. Ingresá de nuevo."
                        : (extractMessage(body) ?? "No pudimos guardar los cambios."),
            }
        }

        //- El nombre del vendedor se ve en las tarjetas y en el detalle: que el catálogo cacheado lo tome
        updateTag("listings")

        return { ok: true, slug: body?.slug ?? "" }
    } catch {
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}