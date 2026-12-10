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
import {
    cancelSubscriptionAction,
    reactivateSubscriptionAction,
} from "@/features/actions/admin/billing/admin-billing.actions"
import { AdminSubscriptionStatus } from "@/lib/interfaces/admin/admin-billing.interface"

type Props = {
    id: string
    status: AdminSubscriptionStatus
    expiresAt: string | null
}

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"

export function SubscriptionStatusActions({ id, status, expiresAt }: Props) {
    const [pending, startTransition] = useTransition()
    const [confirmCancel, setConfirmCancel] = useState(false)

    //- Reactivar: la fecha anterior sirve solo si todavía es futura
    const previousIsFuture = expiresAt === null || new Date(expiresAt) > new Date()
    const [keepPrevious, setKeepPrevious] = useState(previousIsFuture)
    const [noExpiry, setNoExpiry] = useState(false)
    const [date, setDate] = useState("")

    function cancel() {
        startTransition(async () => {
            const result = await cancelSubscriptionAction(id)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Suscripción cancelada" : result.message,
            })
            setConfirmCancel(false)
        })
    }

    function reactivate() {
        let expires: string | null | undefined
        if (!keepPrevious) {
            if (noExpiry) expires = null
            else if (date) expires = new Date(`${date}T23:59:59`).toISOString()
            else {
                toast.add({ type: "error", description: "Elegí la fecha de vencimiento" })
                return
            }
        }

        startTransition(async () => {
            const result = await reactivateSubscriptionAction(id, expires)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Suscripción reactivada" : result.message,
            })
        })
    }

    if (status === "CANCELLED") {
        return (
            <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                    Al reactivar, el vendedor vuelve a estar activo y recupera su rol. Sus publicaciones no se
                    republican solas.
                </p>

                {previousIsFuture && (
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={keepPrevious} onChange={(e) => setKeepPrevious(e.target.checked)} />
                        Conservar el vencimiento anterior
                    </label>
                )}

                {!keepPrevious && (
                    <div className="flex flex-wrap items-center gap-3">
                        <input
                            type="date"
                            className={field}
                            value={date}
                            disabled={noExpiry}
                            onChange={(e) => setDate(e.target.value)}
                            aria-label="Nuevo vencimiento"
                        />
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={noExpiry} onChange={(e) => setNoExpiry(e.target.checked)} />
                            Sin vencimiento
                        </label>
                    </div>
                )}

                <Button className="rounded-sm" disabled={pending} onClick={reactivate}>
                    {pending ? "Reactivando…" : "Reactivar suscripción"}
                </Button>
            </div>
        )
    }

    return (
        <>
            <Button variant="destructive" className="rounded-sm" disabled={pending} onClick={() => setConfirmCancel(true)}>
                Cancelar suscripción
            </Button>

            <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Cancelar esta suscripción?</AlertDialogTitle>
                        <AlertDialogDescription>
                            El vendedor se da de baja, su rol vuelve a «Usuario» y pierde las publicaciones destacadas.
                            No se borra nada y se puede reactivar después.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Volver</AlertDialogCancel>
                        <AlertDialogAction disabled={pending} onClick={cancel}>
                            {pending ? "Cancelando…" : "Cancelar suscripción"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}