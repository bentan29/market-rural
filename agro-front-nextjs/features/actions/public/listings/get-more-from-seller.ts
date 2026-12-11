import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import type { ListingType } from "@/lib/types/listing.type"

const API = process.env.API_URL

export async function getMoreFromSeller(slug: string, limit = 12): Promise<ListingType[]> {
    "use cache"
    cacheLife("minutes")
    cacheTag("listings", `listing-${slug}`)

    //- Se corta a los 8 s y se lanza el error: así un fallo no queda guardado en el caché
    const res = await fetch(`${API}/listings/${encodeURIComponent(slug)}/more?limit=${limit}`, {
        signal: AbortSignal.timeout(8_000),
    })
    if (!res.ok) throw new Error(`No se pudieron cargar más publicaciones del vendedor (${res.status})`)

    return (await res.json()) as ListingType[]
}