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
import type { ActionResult } from "@/features/actions/admin/admin-fetch"
import {
    changeListingStatusAction,
    deleteListingAction,
    featureListingAction,
    unfeatureListingAction,
} from "@/features/actions/admin/listings/admin-listings.actions"
import { AdminListingStatus, ADMIN_LISTING_STATUSES, LISTING_STATUS_LABEL } from "@/lib/interfaces/admin/admin-listing.interface"

type Props = {
    id: string
    status: AdminListingStatus
    operation: "SALE" | "RENT"
    featured: boolean
}

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function ListingAdminActions({ id, status, operation, featured }: Props) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [target, setTarget] = useState<AdminListingStatus>(status)
    const [confirmDelete, setConfirmDelete] = useState(false)

    //- Una venta no se marca "alquilada" ni un alquiler "vendida"
    const options = ADMIN_LISTING_STATUSES.filter(
        (s) => !(s === "SOLD" && operation === "RENT") && !(s === "RENTED" && operation === "SALE"),
    )

    function run(action: () => Promise<ActionResult<unknown>>, success: string, after?: () => void) {
        startTransition(async () => {
            const result = await action()
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? success : result.message,
            })
            setConfirmDelete(false)
            if (result.ok) after?.()
        })
    }

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                <select
                    aria-label="Estado"
                    className={field}
                    value={target}
                    disabled={pending}
                    onChange={(e) => setTarget(e.target.value as AdminListingStatus)}
                >
                    {options.map((s) => (
                        <option key={s} value={s}>{LISTING_STATUS_LABEL[s]}</option>
                    ))}
                </select>
                <Button
                    variant="outline"
                    className="rounded-sm"
                    disabled={pending || target === status}
                    onClick={() => run(() => changeListingStatusAction(id, target), "Estado actualizado")}
                >
                    Cambiar estado
                </Button>

                {featured ? (
                    <Button
                        variant="outline"
                        className="rounded-sm"
                        disabled={pending}
                        onClick={() => run(() => unfeatureListingAction(id), "Destacado quitado")}
                    >
                        Quitar destacado
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        className="rounded-sm"
                        disabled={pending || status !== "PUBLISHED"}
                        title={status !== "PUBLISHED" ? "Solo las publicadas se pueden destacar" : undefined}
                        onClick={() => run(() => featureListingAction(id), "Publicación destacada")}
                    >
                        Destacar
                    </Button>
                )}

                <Button
                    variant="destructive"
                    className="ml-auto rounded-sm"
                    disabled={pending}
                    onClick={() => setConfirmDelete(true)}
                >
                    Eliminar
                </Button>
            </div>

            <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar esta publicación?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Se borra para siempre, junto con sus fotos, favoritos y consultas. Para sacarla del sitio sin
                            perder nada, usá el estado «Pausada».
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={pending}
                            onClick={() =>
                                run(() => deleteListingAction(id), "Publicación eliminada", () =>
                                    router.push("/admin/publicaciones"),
                                )
                            }
                        >
                            {pending ? "Eliminando…" : "Eliminar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}