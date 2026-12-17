"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { createPlanAction, updatePlanAction, type PlanInput } from "@/features/actions/admin/billing/admin-billing.actions"
import { cn } from "@/lib/utils"
import { AdminPlan } from "@/lib/interfaces/admin/admin-billing.interface"

const field =
    "h-10 w-full rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function PlanForm({ plan }: { plan?: AdminPlan }) {

    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [form, setForm] = useState({
        name: plan?.name ?? "",
        price: plan ? String(plan.price) : "",
        maxListings: plan ? String(plan.maxListings) : "",
        maxFeatured: plan ? String(plan.maxFeatured) : "0",
        features: plan?.features.join("\n") ?? "",
        allowsBanner: plan?.allowsBanner ?? false,
        isActive: plan?.isActive ?? true,
    })

    const set = (key: "name" | "price" | "maxListings" | "maxFeatured" | "features") =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm({ ...form, [key]: e.target.value })

    function onSubmit(e: React.FormEvent) {
        e.preventDefault()

        const body: PlanInput = {
            name: form.name.trim(),
            price: Number(form.price),
            maxListings: Number(form.maxListings),
            maxFeatured: Number(form.maxFeatured),
            allowsBanner: form.allowsBanner,
            features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
            isActive: form.isActive,
        }

        startTransition(async () => {
            const result = plan ? await updatePlanAction(plan.id, body) : await createPlanAction(body)

            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? (plan ? "Plan actualizado" : "Plan creado") : result.message,
            })
            if (result.ok && !plan) router.push("/admin/planes")
        })
    }

    return (
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Nombre
                <input className={field} value={form.name} onChange={set("name")} maxLength={40} required />
            </label>

            <label className="space-y-1.5 text-sm font-medium">
                Precio (USD)
                <input className={field} type="number" min={0} step="0.01" value={form.price} onChange={set("price")} required />
            </label>

            <label className="space-y-1.5 text-sm font-medium">
                Publicaciones máximas
                <input className={field} type="number" min={1} step={1} value={form.maxListings} onChange={set("maxListings")} required />
            </label>

            <label className="space-y-1.5 text-sm font-medium">
                Destacadas a la vez
                <input className={field} type="number" min={0} step={1} value={form.maxFeatured} onChange={set("maxFeatured")} required />
            </label>

            <div className="flex flex-col justify-end gap-3 pb-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.allowsBanner}
                        onChange={(e) => setForm({ ...form, allowsBanner: e.target.checked })}
                    />
                    Permite banner en el perfil
                </label>

                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    Plan activo (se ofrece a los vendedores)
                </label>
            </div>

            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Características (una por línea)
                <textarea
                    className={cn(field, "min-h-32 py-2")}
                    value={form.features}
                    onChange={set("features")}
                    placeholder={"Hasta 50 publicaciones\nSoporte por WhatsApp"}
                />
            </label>

            <div className="sm:col-span-2">
                <Button type="submit" className="rounded-sm" disabled={pending}>
                    {pending ? "Guardando…" : plan ? "Guardar cambios" : "Crear plan"}
                </Button>
            </div>
        </form>
    )
}