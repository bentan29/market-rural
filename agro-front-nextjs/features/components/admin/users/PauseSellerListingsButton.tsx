"use client"

import { useState, useTransition } from "react"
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
import { pauseSellerListingsAction } from "@/features/actions/admin/listings/admin-listings.actions"

export function PauseSellerListingsButton({ sellerId, userId }: { sellerId: string; userId: string }) {
    const [open, setOpen] = useState(false)
    const [pending, startTransition] = useTransition()

    function onConfirm() {
        startTransition(async () => {
            const result = await pauseSellerListingsAction(sellerId, userId)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok
                    ? result.data.paused === 0
                        ? "No tenía publicaciones publicadas"
                        : `${result.data.paused} publicaciones pausadas`
                    : result.message,
            })
            setOpen(false)
        })
    }

    return (
        <>
            <Button variant="outline" size="sm" className="rounded-sm" onClick={() => setOpen(true)}>
                Pausar sus publicaciones
            </Button>

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Pausar todas sus publicaciones?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Las publicadas dejan de verse en el sitio y pierden el destacado. No se borra nada: después
                            las podés volver a publicar una por una.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction disabled={pending} onClick={onConfirm}>
                            {pending ? "Pausando…" : "Pausar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}