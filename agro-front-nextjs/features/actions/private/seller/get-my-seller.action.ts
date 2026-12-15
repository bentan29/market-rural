"use server"

import { authFetch } from "@/lib/auth/server-fetch"
import { readJson } from "@/lib/http/response"

export type MySeller = {
    displayName: string
    slug: string
    avatarUrl: string | null
    about: string | null
    whatsapp: string | null
    // website: string | null
    country: string
    location: string
    createdAt: string
}

//- null si no es vendedor activo
export async function getMySeller(): Promise<MySeller | null> {
    try {
        const res = await authFetch("/seller/me")
        if (!res.ok) return null
        return await readJson<MySeller>(res)
    } catch {
        return null
    }
}