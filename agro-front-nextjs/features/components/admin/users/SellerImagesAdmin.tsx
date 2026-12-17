"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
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
import { removeSellerImageAction } from "@/features/actions/admin/users/admin-users.actions"
import { cloudinaryCardLoader } from "@/lib/cloudinary"

type Kind = "logo" | "banner"

type Props = {
    userId: string
    logoPublicId: string | null
    bannerPublicId: string | null
}

const LABEL: Record<Kind, string> = { logo: "logo", banner: "banner" }

export function SellerImagesAdmin({ userId, logoPublicId, bannerPublicId }: Props) {
    const [pending, startTransition] = useTransition()
    const [confirm, setConfirm] = useState<Kind | null>(null)

    function remove(kind: Kind) {
        startTransition(async () => {
            const result = await removeSellerImageAction(userId, kind)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? `Se quitó el ${LABEL[kind]}` : result.message,
            })
            setConfirm(null)
        })
    }

    return (
        <>
            <div className="space-y-4 border-t border-dashed pt-3">
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Logo</p>
                    {logoPublicId ? (
                        <div className="flex items-center gap-3">
                            <div className="relative size-20 overflow-hidden rounded-sm border bg-white">
                                <Image
                                    loader={cloudinaryCardLoader}
                                    src={logoPublicId}
                                    alt="Logo del vendedor"
                                    fill
                                    sizes="80px"
                                    className="object-contain"
                                />
                            </div>
                            <Button variant="outline" size="sm" className="rounded-sm" disabled={pending} onClick={() => setConfirm("logo")}>
                                Quitar logo
                            </Button>
                        </div>
                    ) : (
                        <p className="text-sm font-medium">Sin logo</p>
                    )}
                </div>

                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Banner</p>
                    {bannerPublicId ? (
                        <div className="space-y-2">
                            <div className="relative aspect-4/1 w-full max-w-md overflow-hidden rounded-sm border bg-muted">
                                <Image
                                    loader={cloudinaryCardLoader}
                                    src={bannerPublicId}
                                    alt="Banner del vendedor"
                                    fill
                                    sizes="448px"
                                    className="object-cover"
                                />
                            </div>
                            <Button variant="outline" size="sm" className="rounded-sm" disabled={pending} onClick={() => setConfirm("banner")}>
                                Quitar banner
                            </Button>
                        </div>
                    ) : (
                        <p className="text-sm font-medium">Sin banner</p>
                    )}
                </div>
            </div>

            <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Quitar el {confirm ? LABEL[confirm] : ""}?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Se borra definitivamente. El vendedor puede subir otro cuando quiera.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction disabled={pending} onClick={() => confirm && remove(confirm)}>
                            {pending ? "Quitando…" : "Quitar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}