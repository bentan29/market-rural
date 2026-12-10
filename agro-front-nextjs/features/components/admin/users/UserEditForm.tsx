"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { updateAdminUserAction } from "@/features/actions/admin/users/admin-users.actions"

type Props = {
    id: string
    fullName: string | null
    email: string
    hasGoogle: boolean
}

const field =
    "h-10 w-full rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"

export function UserEditForm({ id, fullName, email, hasGoogle }: Props) {
    const [pending, startTransition] = useTransition()
    const [form, setForm] = useState({ fullName: fullName ?? "", email })

    const dirty = form.fullName.trim() !== (fullName ?? "") || form.email.trim() !== email

    function onSubmit(e: React.FormEvent) {
        e.preventDefault()

        const body: { fullName?: string; email?: string } = {}
        if (form.fullName.trim() !== (fullName ?? "")) body.fullName = form.fullName.trim()
        if (form.email.trim() !== email) body.email = form.email.trim()

        startTransition(async () => {
            const result = await updateAdminUserAction(id, body)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Cambios guardados" : result.message,
            })
        })
    }

    return (
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
                Nombre
                <input
                    className={field}
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    maxLength={80}
                />
            </label>

            <label className="space-y-1.5 text-sm font-medium">
                Email
                <input
                    type="email"
                    className={field}
                    value={form.email}
                    disabled={hasGoogle}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    maxLength={120}
                />
                {hasGoogle && (
                    <span className="block text-xs font-normal text-muted-foreground">
                        Cuenta de Google: el email no se cambia.
                    </span>
                )}
            </label>

            <div className="flex items-end sm:col-span-2">
                <Button type="submit" className="rounded-sm" disabled={!dirty || pending}>
                    {pending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </div>
        </form>
    )
}
