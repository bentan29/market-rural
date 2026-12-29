import { z } from "zod"

export const contactSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Ingresá tu nombre")
        .max(80, "Máximo 80 caracteres"),
    email: z
        .string()
        .trim()
        .min(1, "Ingresá tu email")
        .email("Ingresá un email válido")
        .max(120, "Máximo 120 caracteres"),
    phone: z
        .string()
        .trim()
        .min(1, "Ingresá tu teléfono")
        .regex(/^\+?[\d\s()-]{6,20}$/, "Ingresá un teléfono válido"),
    message: z
        .string()
        .trim()
        .min(10, "Contanos un poco más (mínimo 10 caracteres)")
        .max(1000, "Máximo 1000 caracteres"),
    //- Campo trampa anti-spam: una persona real lo deja sin tildar
    ref_code: z.boolean(),
})

export type ContactValues = z.infer<typeof contactSchema>