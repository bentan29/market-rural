import z from "zod"

export const profileSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "El nombre debe tener al menos 2 caracteres")
        .max(50, "El nombre es demasiado largo"),
})
export type ProfileValues = z.infer<typeof profileSchema>