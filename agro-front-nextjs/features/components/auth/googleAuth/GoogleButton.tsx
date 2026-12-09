'use client'

import Script from "next/script"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { apiFetch } from "@/lib/api"
import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/providers/AuthProvider"

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (config: {
                        client_id: string
                        callback: (response: { credential: string }) => void
                    }) => void
                    renderButton: (element: HTMLElement, options: Record<string, unknown>) => void
                }
            }
        }
    }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

//- Solo rutas internas: "//evil.com" o "https://..." serían un redirect abierto
const safeNext = (next?: string) =>
    next && next.startsWith('/') && !next.startsWith('//') ? next : '/'

type Props = {
    /** Ruta a la que volver después de ingresar */
    next?: string
}

export function GoogleButton({ next }: Props) {
    const { setUser } = useAuth()
    const router = useRouter()

    const containerRef = useRef<HTMLDivElement>(null)
    const [scriptReady, setScriptReady] = useState(false)

    //- Siempre la versión más nueva de estos valores, sin reiniciar el botón de Google
    const latest = useRef({ next, router, setUser })
    useEffect(() => {
        latest.current = { next, router, setUser }
    })

    //- Si el script ya estaba cargado (por ejemplo, al volver desde otra página)
    useEffect(() => {
        if (window.google?.accounts?.id) setScriptReady(true)
    }, [])

    useEffect(() => {
        if (!scriptReady || !CLIENT_ID || !containerRef.current || !window.google) return

        async function handleCredential(credential: string) {
            try {
                const res = await apiFetch("/auth/google", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ credential }),
                })

                if (!res.ok) {
                    const body = await res.json().catch(() => null)
                    toast.add({
                        type: "error",
                        description: body?.message ?? "No se pudo iniciar sesión con Google",
                    })
                    return
                }

                const data = await res.json()
                const { next, router, setUser } = latest.current

                setUser(data.user)
                toast.add({ type: "success", description: "Login exitoso" })

                router.push(safeNext(next))
                router.refresh()
            } catch {
                toast.add({ type: "error", description: "Ocurrió un error inesperado" })
            }
        }

        window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (response) => void handleCredential(response.credential),
        })

        window.google.accounts.id.renderButton(containerRef.current, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "continue_with",
            shape: "rectangular",
            locale: "es",
            width: Math.min(400, containerRef.current.offsetWidth || 320),
        })
    }, [scriptReady])

    if (!CLIENT_ID) return null

    return (
        <>
            <Script
                src="https://accounts.google.com/gsi/client"
                strategy="afterInteractive"
                onLoad={() => setScriptReady(true)}
            />
            <div ref={containerRef} className="flex min-h-10 w-full justify-center" />
        </>
    )
}