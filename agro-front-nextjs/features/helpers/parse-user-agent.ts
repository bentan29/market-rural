//- Lectura simple del user agent: navegador y sistema (el orden de los if importa)
export function parseUserAgent(ua: string | null): string {
    if (!ua) return "Desconocido"

    const browser =
        /Edg\//.test(ua) ? "Edge"
            : /OPR\//.test(ua) ? "Opera"
                : /Firefox\//.test(ua) ? "Firefox"
                    : /Chrome\//.test(ua) ? "Chrome"
                        : /Safari\//.test(ua) ? "Safari"
                            : "Navegador"

    const os =
        /Android/.test(ua) ? "Android"
            : /iPhone|iPad|iPod/.test(ua) ? "iOS"
                : /Windows/.test(ua) ? "Windows"
                    : /Mac OS X/.test(ua) ? "macOS"
                        : /Linux/.test(ua) ? "Linux"
                            : "otro sistema"

    return `${browser} en ${os}`
}