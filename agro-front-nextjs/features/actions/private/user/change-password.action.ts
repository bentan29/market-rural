"use server"

import {
    changePasswordSchema,
    type ChangePasswordState,
} from "@/features/schemas/accounts/change-password.schema"
import { authFetch } from "@/lib/auth/server-fetch"

export async function changePasswordAction(
    _prev: ChangePasswordState,
    formData: FormData,
): Promise<ChangePasswordState> {
    const parsed = changePasswordSchema.safeParse({
        currentPassword: formData.get("currentPassword"),
        newPassword: formData.get("newPassword"),
        confirmPassword: formData.get("confirmPassword"),
    })

    if (!parsed.success) {
        const fieldErrors: NonNullable<ChangePasswordState["fieldErrors"]> = {}
        for (const issue of parsed.error.issues) {
            const key = issue.path[0] as keyof typeof fieldErrors
            if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
        }
        return { ok: false, fieldErrors }
    }

    const { currentPassword, newPassword } = parsed.data

    // ⬇ Copiá de update-profile.action.ts: cómo obtenés el token y la URL base.
    //   Cambiá solo el método/endpoint por el que ya tenías para la contraseña.
    const res = await authFetch("/user/me/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
    })

    if (res.status === 401 || res.status === 400) {
        return {
            ok: false,
            fieldErrors: { currentPassword: "La contraseña actual es incorrecta" },
        }
    }
    if (!res.ok) {
        return { ok: false, message: "No pudimos cambiar la contraseña. Probá de nuevo." }
    }

    return { ok: true, message: "Contraseña actualizada" }
}