import type { MetadataRoute } from "next"
import { cacheLife, cacheTag } from "next/cache"
import { connection } from "next/server"
import { CATALOG_COUNTRIES } from "@/features/constants/catalog/countries"
import { SITE_URL } from "@/features/constants/site/url"

const API = process.env.API_URL

type Entry = { slug: string; updatedAt: string }

//- Cacheada por horas. Si el backend falla, LANZA: un error no se cachea, así no queda un sitemap vacío guardado
//- El tag "listings" es el que ya invalidan crear/editar publicación y editar vendedor
async function getEntries(path: string): Promise<Entry[]> {
    "use cache"
    cacheLife("hours")
    cacheTag("listings")

    if (!API) throw new Error("Falta API_URL en las variables de entorno")

    const res = await fetch(`${API.replace(/\/$/, "")}${path}`, { signal: AbortSignal.timeout(8_000) })
    if (!res.ok) throw new Error(`Sitemap ${path}: el servidor respondió ${res.status}`)

    return res.json()
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    //- Se arma al pedirlo y no en el build: el backend (Render) puede estar dormido cuando Vercel compila
    await connection()

    const url = (path: string) => `${SITE_URL}${path}`

    const staticPages: MetadataRoute.Sitemap = [
        { url: url("/"), priority: 1 },
        { url: url("/maquinarias"), priority: 0.9 },
        ...CATALOG_COUNTRIES.map((country) => ({
            url: url(`/maquinarias/${country.slug}`),
            priority: 0.8,
        })),
        { url: url("/vender"), priority: 0.6 },
        { url: url("/nosotros"), priority: 0.4 },
        { url: url("/terminos"), priority: 0.2 },
        { url: url("/privacidad"), priority: 0.2 },
    ]

    //- Si el backend no responde, el sitemap sale con las páginas fijas y se reintenta en el próximo pedido
    const [listings, sellers] = await Promise.all([
        getEntries("/listings/sitemap").catch(() => [] as Entry[]),
        getEntries("/seller/sitemap").catch(() => [] as Entry[]),
    ])

    return [
        ...staticPages,
        ...listings.map((item) => ({
            url: url(`/maquinaria/${item.slug}`),
            lastModified: new Date(item.updatedAt),
            priority: 0.7,
        })),
        ...sellers.map((item) => ({
            url: url(`/agente/${item.slug}`),
            lastModified: new Date(item.updatedAt),
            priority: 0.5,
        })),
    ]
}