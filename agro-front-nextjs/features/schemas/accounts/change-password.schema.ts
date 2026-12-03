import { z } from "zod"

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Ingresá tu contraseña actual"),
        newPassword: z
            .string()
            .min(8, "Mínimo 8 caracteres")
            .max(72, "Máximo 72 caracteres"),
        confirmPassword: z.string().min(1, "Repetí la nueva contraseña"),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden",
    })
    .refine((d) => d.newPassword !== d.currentPassword, {
        path: ["newPassword"],
        message: "La nueva contraseña debe ser distinta a la actual",
    })

export type ChangePasswordState = {
    ok: boolean
    message?: string
    fieldErrors?: Partial<Record<"currentPassword" | "newPassword" | "confirmPassword", string>>
}