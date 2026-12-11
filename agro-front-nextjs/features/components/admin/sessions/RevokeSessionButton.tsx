"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { revokeAdminSessionAction } from "@/features/actions/admin/sessions/admin-sessions.actions"

export function RevokeSessionButton({ id, isOwn }: { id: string; isOwn: boolean }) {
    const [pending, startTransition] = useTransition()

    function onRevoke() {
        const message = isOwn
            ? "Esta sesión es de tu propia cuenta. Si es la que estás usando, vas a tener que volver a iniciar sesión. ¿Cerrarla?"
            : "¿Cerrar esta sesión? El usuario tendrá que volver a iniciar sesión."

        if (!window.confirm(message)) return

        startTransition(async () => {
            const result = await revokeAdminSessionAction(id)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Sesión cerrada" : result.message,
            })
        })
    }

    return (
        <Button variant="outline" size="sm" className="rounded-sm" disabled={pending} onClick={onRevoke}>
            {pending ? "Cerrando…" : "Cerrar"}
        </Button>
    )
}