"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { deleteAdminInquiryAction } from "@/features/actions/admin/inquiries/admin-inquiries.actions"

export function DeleteInquiryButton({ id }: { id: string }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()

    function onDelete() {
        if (!window.confirm("¿Eliminar esta consulta? Se borra para siempre, también de la bandeja del vendedor.")) return

        startTransition(async () => {
            const result = await deleteAdminInquiryAction(id)

            if (!result.ok) {
                toast.add({ type: "error", description: result.message })
                return
            }

            toast.add({ type: "success", description: "Consulta eliminada" })
            router.push("/admin/consultas")
        })
    }

    return (
        <Button variant="destructive" className="rounded-sm" disabled={pending} onClick={onDelete}>
            {pending ? "Eliminando…" : "Eliminar consulta"}
        </Button>
    )
}