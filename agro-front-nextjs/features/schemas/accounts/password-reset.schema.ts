import z from "zod"

export const forgotPasswordSchema = z.object({
    email: z.string().trim().toLowerCase().email("Email inválido"),
})
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
    .object({
        password: z
            .string()
            .min(8, "Mínimo 8 caracteres")
            .max(72, "Máximo 72 caracteres"),
        confirmPassword: z.string().min(1, "Confirmá tu contraseña"),
    })
    .refine((v) => v.password === v.confirmPassword, {
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
    })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>