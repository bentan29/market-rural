"use server"

import { extractMessage, readJson } from "@/lib/http/response"

const API = process.env.API_URL

export type ForgotPasswordResult = { ok: true } | { ok: false; message: string }

export async function forgotPasswordAction(email: string): Promise<ForgotPasswordResult> {
    if (!API) return { ok: false, message: "Falta API_URL en las variables de entorno" }

    try {
        const res = await fetch(`${API}/auth/forgot-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
            cache: "no-store",
        })
        const body = await readJson<{ message?: string | string[] }>(res)

        if (!res.ok) return { ok: false, message: extractMessage(body) ?? "No pudimos procesar el pedido. Probá de nuevo." }

        return { ok: true }
    } catch {
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}

export type ResetPasswordResult =
    | { ok: true }
    | { ok: false; message: string; code?: string }

export async function resetPasswordAction(token: string, password: string): Promise<ResetPasswordResult> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
        return { ok: false, message: "El enlace no es válido.", code: "TOKEN_INVALID" }
    }
    if (!API) return { ok: false, message: "Falta API_URL en las variables de entorno" }

    try {
        const res = await fetch(`${API}/auth/reset-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, password }),
            cache: "no-store",
        })
        const body = await readJson<{ code?: string; message?: string | string[] }>(res)

        if (!res.ok) {
            return {
                ok: false,
                code: body?.code,
                message: extractMessage(body) ?? "No pudimos cambiar la contraseña. Probá de nuevo.",
            }
        }

        return { ok: true }
    } catch {
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}