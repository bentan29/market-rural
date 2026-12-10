"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { deletePlanAction } from "@/features/actions/admin/billing/admin-billing.actions"

export function DeletePlanButton({ id, name, subscriptions }: { id: string; name: string; subscriptions: number }) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [pending, startTransition] = useTransition()

    const blocked = subscriptions > 0

    function onConfirm() {
        startTransition(async () => {
            const result = await deletePlanAction(id)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Plan eliminado" : result.message,
            })
            setOpen(false)
            if (result.ok) router.push("/admin/planes")
        })
    }

    return (
        <>
            <Button
                variant="destructive"
                className="rounded-sm"
                disabled={blocked}
                title={blocked ? "Tiene suscripciones: desactivalo en vez de borrarlo" : undefined}
                onClick={() => setOpen(true)}
            >
                Eliminar plan
            </Button>

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar el plan «{name}»?</AlertDialogTitle>
                        <AlertDialogDescription>Se borra para siempre. No tiene suscripciones asociadas.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction disabled={pending} onClick={onConfirm}>
                            {pending ? "Eliminando…" : "Eliminar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}