"use server"

import { headers } from "next/headers"
import { contactSchema, type ContactValues } from "@/features/schemas/contact/contact.schema"
import { extractMessage, readJson } from "@/lib/http/response"

const API = process.env.API_URL

export type ContactResult = { ok: true } | { ok: false; status?: number; message: string }

export async function sendContactAction(values: ContactValues): Promise<ContactResult> {

    //- Un Server Action es un endpoint público: se valida de nuevo en el servidor
    const parsed = contactSchema.safeParse(values)
    if (!parsed.success) {
        return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" }
    }

    // console.log("[contact] ref_code:", JSON.stringify(parsed.data.ref_code), "| API:", API)


    //- Campo trampa completo: se responde "bien" sin hacer nada, para que el bot no sepa que lo detectamos
    if (parsed.data.ref_code) return { ok: true }

    if (!API) {
        // console.error("sendContactAction: falta API_URL")
        return { ok: false, message: "No pudimos enviar tu mensaje. Probá de nuevo más tarde." }
    }

    //- La IP real de la persona: el backend la usa para limitar envíos (desde acá, él solo vería la de Vercel)
    const requestHeaders = await headers()
    const ip =
        requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        requestHeaders.get("x-real-ip") ??
        ""

    const { name, email, phone, message } = parsed.data

    try {
        const res = await fetch(`${API}/contact`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(ip && { "x-client-ip": ip }),
            },
            body: JSON.stringify({ name, email, phone, message }),
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        })
        // console.log("[contact] respuesta:", res.status, `${API}/contact`)
        const body = await readJson<{ message?: string | string[] }>(res)

        if (!res.ok) {
            return {
                ok: false,
                status: res.status,
                message:
                    res.status === 429
                        ? "Enviaste muchos mensajes seguidos. Probá de nuevo más tarde."
                        : (extractMessage(body) ?? "No pudimos enviar tu mensaje. Probá de nuevo."),
            }
        }

        return { ok: true }
    } catch (error) {
        console.error("sendContactAction:", error)
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}