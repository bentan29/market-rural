import { cookies } from "next/headers"
import { ACCESS_COOKIE_NAME } from "@/lib/types/auth.type"

export type ActionResult<T> =
    | { ok: true; data: T }
    | { ok: false; status: number; message: string }

//- Llama a Nest DIRECTO desde el servidor de Next, reenviando la cookie del access token
export async function adminFetch<T>(
    path: string,
    init: Omit<RequestInit, "headers"> = {},
): Promise<ActionResult<T>> {
    const apiUrl = process.env.API_URL?.replace(/\/$/, "")
    if (!apiUrl) return { ok: false, status: 500, message: "Falta configurar API_URL" }

    const access = (await cookies()).get(ACCESS_COOKIE_NAME)?.value

    try {
        const res = await fetch(`${apiUrl}${path}`, {
            ...init,
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                ...(access ? { Cookie: `${ACCESS_COOKIE_NAME}=${access}` } : {}),
            },
        })

        //- Algunas respuestas vienen vacías: se lee como texto antes de parsear
        const text = await res.text()
        const body = text ? JSON.parse(text) : null

        if (!res.ok) {
            const message = Array.isArray(body?.message)
                ? body.message.join(". ")
                : (body?.message ?? "Ocurrió un error")
            return { ok: false, status: res.status, message }
        }

        return { ok: true, data: body as T }
    } catch {
        return { ok: false, status: 500, message: "No se pudo conectar con el servidor" }
    }
}