"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { updateSubscriptionAction } from "@/features/actions/admin/billing/admin-billing.actions"

type Props = {
    id: string
    planId: string
    expiresAt: string | null
    isComplimentary: boolean
    plans: { id: string; name: string; isActive: boolean }[]
}

const field =
    "h-10 w-full rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"

//- "2026-12-31" en la hora local (sv-SE da el formato ISO)
const toDateInput = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("sv-SE") : "")

//- El vencimiento es el final del día elegido, en la hora local
const toIsoEndOfDay = (date: string) => new Date(`${date}T23:59:59`).toISOString()

export function SubscriptionEditForm({ id, planId, expiresAt, isComplimentary, plans }: Props) {
    const [pending, startTransition] = useTransition()
    const [form, setForm] = useState({
        planId,
        noExpiry: expiresAt === null,
        date: toDateInput(expiresAt),
        isComplimentary,
    })

    const expiryChanged = form.noExpiry ? expiresAt !== null : form.date !== toDateInput(expiresAt)
    const dirty = form.planId !== planId || form.isComplimentary !== isComplimentary || expiryChanged

    function onSubmit(e: React.FormEvent) {
        e.preventDefault()

        if (expiryChanged && !form.noExpiry && !form.date) {
            toast.add({ type: "error", description: "Elegí la fecha de vencimiento" })
            return
        }

        const body: { planId?: string; expiresAt?: string | null; isComplimentary?: boolean } = {}
        if (form.planId !== planId) body.planId = form.planId
        if (form.isComplimentary !== isComplimentary) body.isComplimentary = form.isComplimentary
        if (expiryChanged) body.expiresAt = form.noExpiry ? null : toIsoEndOfDay(form.date)

        startTransition(async () => {
            const result = await updateSubscriptionAction(id, body)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Suscripción actualizada" : result.message,
            })
        })
    }

    return (
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">
                Plan
                <select
                    className={field}
                    value={form.planId}
                    onChange={(e) => setForm({ ...form, planId: e.target.value })}
                >
                    {plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                            {plan.name}{plan.isActive ? "" : " (inactivo)"}
                        </option>
                    ))}
                </select>
            </label>

            <div className="space-y-1.5 text-sm font-medium">
                <label htmlFor="expires">Vence el</label>
                <input
                    id="expires"
                    type="date"
                    className={field}
                    value={form.date}
                    disabled={form.noExpiry}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                <label className="flex items-center gap-2 text-xs font-normal">
                    <input
                        type="checkbox"
                        checked={form.noExpiry}
                        onChange={(e) => setForm({ ...form, noExpiry: e.target.checked })}
                    />
                    Sin vencimiento
                </label>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                <input
                    type="checkbox"
                    checked={form.isComplimentary}
                    onChange={(e) => setForm({ ...form, isComplimentary: e.target.checked })}
                />
                Cortesía (sin cobro)
            </label>

            <div className="sm:col-span-2">
                <Button type="submit" className="rounded-sm" disabled={!dirty || pending}>
                    {pending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </div>
        </form>
    )
}