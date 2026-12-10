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
    resendUserVerificationAction,
    revokeUserSessionsAction,
    setUserActiveAction,
    verifyUserEmailAction,
} from "@/features/actions/admin/users/admin-users.actions"
import type { ActionResult } from "@/features/actions/admin/admin-fetch"

type Props = {
    id: string
    isActive: boolean
    emailVerified: boolean
    isSelf: boolean
    sessionsCount: number
}

type Dialog = "block" | "unblock" | "sessions" | null

export function UserAdminActions({ id, isActive, emailVerified, isSelf, sessionsCount }: Props) {
    const [pending, startTransition] = useTransition()
    const [dialog, setDialog] = useState<Dialog>(null)

    function run(action: () => Promise<ActionResult<unknown>>, success: string) {
        startTransition(async () => {
            const result = await action()
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? success : result.message,
            })
            setDialog(null)
        })
    }

    const content = {
        block: {
            title: "¿Bloquear este usuario?",
            text: "No va a poder ingresar y se cierran todas sus sesiones. Sus publicaciones no se ocultan solas.",
            confirm: "Bloquear",
            onConfirm: () => run(() => setUserActiveAction(id, false), "Usuario bloqueado"),
        },
        unblock: {
            title: "¿Reactivar este usuario?",
            text: "Va a poder volver a ingresar con su cuenta.",
            confirm: "Reactivar",
            onConfirm: () => run(() => setUserActiveAction(id, true), "Usuario reactivado"),
        },
        sessions: {
            title: "¿Cerrar todas sus sesiones?",
            text: "Tendrá que volver a iniciar sesión en todos sus dispositivos.",
            confirm: "Cerrar sesiones",
            onConfirm: () => run(() => revokeUserSessionsAction(id), "Sesiones cerradas"),
        },
    }

    const current = dialog ? content[dialog] : null

    return (
        <>
            <div className="flex flex-wrap gap-2">
                {!emailVerified && (
                    <>
                        <Button
                            variant="outline"
                            className="rounded-sm"
                            disabled={pending || !isActive}
                            title={!isActive ? "Está bloqueado" : undefined}
                            onClick={() => run(() => resendUserVerificationAction(id), "Correo de verificación en cola")}
                        >
                            Reenviar verificación
                        </Button>
                        <Button
                            variant="outline"
                            className="rounded-sm"
                            disabled={pending}
                            onClick={() => run(() => verifyUserEmailAction(id), "Email validado")}
                        >
                            Validar email
                        </Button>
                    </>
                )}

                <Button
                    variant="outline"
                    className="rounded-sm"
                    disabled={pending || sessionsCount === 0}
                    onClick={() => setDialog("sessions")}
                >
                    Cerrar sesiones ({sessionsCount})
                </Button>

                {isActive ? (
                    <Button
                        variant="destructive"
                        className="rounded-sm"
                        disabled={pending || isSelf}
                        title={isSelf ? "No podés bloquearte a vos mismo" : undefined}
                        onClick={() => setDialog("block")}
                    >
                        Bloquear
                    </Button>
                ) : (
                    <Button className="rounded-sm" disabled={pending} onClick={() => setDialog("unblock")}>
                        Reactivar
                    </Button>
                )}
            </div>

            <AlertDialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{current?.title}</AlertDialogTitle>
                        <AlertDialogDescription>{current?.text}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction disabled={pending} onClick={current?.onConfirm}>
                            {pending ? "Procesando…" : current?.confirm}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}