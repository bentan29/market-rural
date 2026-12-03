"use server"

import { authFetch } from "@/lib/auth/server-fetch"
import { extractMessage, readJson } from "@/lib/http/response"
import type { SessionUser } from "@/lib/types/auth.type"
import type { ProfileValues } from "@/features/schemas/accounts/profile.schema"

export type UpdateProfileResult =
    | { ok: true; user: SessionUser }
    | { ok: false; status?: number; message: string }

export async function updateProfileAction(values: ProfileValues): Promise<UpdateProfileResult> {
    try {
        const res = await authFetch("/user/me", {
            method: "PATCH",
            body: JSON.stringify({ fullName: values.fullName }),
        })
        const body = await readJson<SessionUser & { message?: string | string[] }>(res)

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

        return { ok: true, user: body as SessionUser }
    } catch {
        return { ok: false, message: "No pudimos conectar con el servidor. Probá de nuevo." }
    }
}