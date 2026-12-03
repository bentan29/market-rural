import type { MetadataRoute } from "next"
import { SITE_URL } from "@/features/constants/site/url"

//- Solo el dominio de producción se indexa: los despliegues de prueba de Vercel quedan cerrados
const isProduction = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === "production"
    : process.env.NODE_ENV === "production"

export default function robots(): MetadataRoute.Robots {
    if (!isProduction) {
        return { rules: { userAgent: "*", disallow: "/" } }
    }

    return {
        rules: {
            userAgent: "*",
            allow: "/",
            //- Solo lo que exige sesión. Las páginas de acceso (login, registro, recuperar contraseña, verificar email)
            //- NO se bloquean: tienen "noindex", y Google solo lo respeta si puede abrirlas
            disallow: [
                "/api/",
                "/admin",
                "/dashboard",
                "/cuenta",
                "/mensajes",
                "/favoritos",
                "/publicaciones",
            ],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}