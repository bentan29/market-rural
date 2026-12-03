//- Dominio canónico (con www, el mismo de metadataBase en el layout). Sin barra al final
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.corbench.com").replace(/\/$/, "")