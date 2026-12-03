"use client"

import { useActionState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { changePasswordAction } from "@/features/actions/private/user/change-password.action"
import type { ChangePasswordState } from "@/features/schemas/accounts/change-password.schema"
import { toast } from "@/components/ui/toast"

const initialState: ChangePasswordState = { ok: false }

export function ChangePasswordForm() {
    const [state, action, pending] = useActionState(changePasswordAction, initialState)
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (state.ok) {
            toast.add({ type: "success", description: state.message})
            formRef.current?.reset()
        } else if (state.message) {
            toast.add({ type: "error", description: state.message})
        }
    }, [state])

    const err = state.fieldErrors

    return (
        <form ref={formRef} action={action} className="max-w-md space-y-4">
            <div className="space-y-2">
                <Label htmlFor="currentPassword">Contraseña actual</Label>
                <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={!!err?.currentPassword}
                    required
                />
                {err?.currentPassword && (
                    <p className="text-sm text-destructive">{err.currentPassword}</p>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="newPassword">Nueva contraseña</Label>
                <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={!!err?.newPassword}
                    required
                />
                {err?.newPassword && (
                    <p className="text-sm text-destructive">{err.newPassword}</p>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="confirmPassword">Repetir nueva contraseña</Label>
                <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={!!err?.confirmPassword}
                    required
                />
                {err?.confirmPassword && (
                    <p className="text-sm text-destructive">{err.confirmPassword}</p>
                )}
            </div>

            <Button type="submit" disabled={pending}>
                {pending ? "Guardando..." : "Cambiar contraseña"}
            </Button>
        </form>
    )
}