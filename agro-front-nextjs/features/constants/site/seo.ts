import type { Metadata } from "next"
import { SITE_URL } from "@/features/constants/site/url"

export const SITE_NAME = "Corbench"
export const SITE_TITLE = "Corbench | Marketplace de maquinaria en venta y alquiler"
export const SITE_DESCRIPTION =
    "Comprá, vendé y alquilá maquinaria de todo tipo en Uruguay, Argentina, Brasil y Paraguay: tractores, excavadoras, camiones, cosechadoras y más."
//- Imagen para compartir en WhatsApp, redes y Google (1200x630, en /public)
export const DEFAULT_OG_IMAGE = "/images/og-default.png"

type Options = {
    /** Sin el sufijo "| Corbench": lo agrega el template del layout */
    title?: string
    description?: string
    /** Ruta canónica SIN parámetros (?page=, filtros): así los filtros no generan páginas duplicadas */
    path: string
    image?: string
    noindex?: boolean
}

//- Cada página que define openGraph reemplaza el del layout completo: por eso se repite todo acá
export function createMetadata({ title, description = SITE_DESCRIPTION, path, image, noindex = false }: Options): Metadata {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_TITLE
    const ogImage = image ?? DEFAULT_OG_IMAGE

    return {
        ...(title && { title }),
        description,
        alternates: { canonical: path },
        openGraph: {
            type: "website",
            siteName: SITE_NAME,
            locale: "es_UY",
            url: `${SITE_URL}${path}`,
            title: fullTitle,
            description,
            images: [{ url: ogImage }],
        },
        twitter: {
            card: "summary_large_image",
            title: fullTitle,
            description,
            images: [ogImage],
        },
        ...(noindex && { robots: { index: false, follow: false } }),
    }
}