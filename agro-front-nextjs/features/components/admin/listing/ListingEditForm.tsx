"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { updateAdminListingAction, type AdminListingUpdate } from "@/features/actions/admin/listings/admin-listings.actions"
import { CATALOG_COUNTRIES } from "@/features/constants/catalog/countries"
import { cloudinaryCardLoader } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"
import { AdminListingDetail } from "@/lib/interfaces/admin/admin-listing.interface"

const field =
    "h-10 w-full rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

const toNumber = (value: string) => (value.trim() === "" ? null : Number(value))

export function ListingEditForm({ listing }: { listing: AdminListingDetail }) {

    const [pending, startTransition] = useTransition()
    const [removed, setRemoved] = useState<string[]>([])
    const [form, setForm] = useState({
        title: listing.title,
        description: listing.description,
        price: String(listing.price),
        location: listing.location,
        country: listing.country ?? "",
        year: String(listing.year),
        hours: listing.hours === null ? "" : String(listing.hours),
        horsepower: listing.horsepower === null ? "" : String(listing.horsepower),
        condition: listing.condition,
    })

    const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm({ ...form, [key]: e.target.value })

    function toggleImage(id: string) {
        setRemoved((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]))
    }

    function onSubmit(e: React.FormEvent) {
        e.preventDefault()

        //- Solo viaja lo que cambió
        const body: AdminListingUpdate = {}
        if (form.title.trim() !== listing.title) body.title = form.title.trim()
        if (form.description.trim() !== listing.description) body.description = form.description.trim()
        if (Number(form.price) !== listing.price) body.price = Number(form.price)
        if (form.location.trim() !== listing.location) body.location = form.location.trim()
        if (form.country && form.country !== listing.country) body.country = form.country
        if (Number(form.year) !== listing.year) body.year = Number(form.year)
        if (toNumber(form.hours) !== listing.hours) body.hours = toNumber(form.hours)
        if (toNumber(form.horsepower) !== listing.horsepower) body.horsepower = toNumber(form.horsepower)
        if (form.condition !== listing.condition) body.condition = form.condition
        if (removed.length > 0) body.removeImageIds = removed

        startTransition(async () => {
            const result = await updateAdminListingAction(listing.id, body)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Cambios guardados" : result.message,
            })
            if (result.ok) setRemoved([])
        })
    }

    const dirty =
        removed.length > 0 ||
        form.title.trim() !== listing.title ||
        form.description.trim() !== listing.description ||
        Number(form.price) !== listing.price ||
        form.location.trim() !== listing.location ||
        (form.country !== "" && form.country !== listing.country) ||
        Number(form.year) !== listing.year ||
        toNumber(form.hours) !== listing.hours ||
        toNumber(form.horsepower) !== listing.horsepower ||
        form.condition !== listing.condition

    return (
        <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Título
                    <input className={field} value={form.title} onChange={set("title")} maxLength={120} />
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    Precio (USD)
                    <input className={field} type="number" min={0} step="0.01" value={form.price} onChange={set("price")} />
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    Condición
                    <select className={field} value={form.condition} onChange={set("condition")}>
                        <option value="NEW">Nueva</option>
                        <option value="USED">Usada</option>
                    </select>
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    Año
                    <input className={field} type="number" value={form.year} onChange={set("year")} />
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    Horas de uso
                    <input className={field} type="number" min={0} value={form.hours} onChange={set("hours")} placeholder="Sin dato" />
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    Potencia (HP)
                    <input className={field} type="number" min={1} value={form.horsepower} onChange={set("horsepower")} placeholder="Sin dato" />
                </label>

                <label className="space-y-1.5 text-sm font-medium">
                    País
                    <select className={field} value={form.country} onChange={set("country")}>
                        {!listing.country && <option value="">Sin país</option>}
                        {CATALOG_COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>{c.name}</option>
                        ))}
                    </select>
                </label>

                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Ubicación
                    <input className={field} value={form.location} onChange={set("location")} maxLength={120} />
                </label>

                <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Descripción
                    <textarea
                        className={cn(field, "min-h-40 py-2")}
                        value={form.description}
                        onChange={set("description")}
                        maxLength={5000}
                    />
                </label>
            </div>

            {listing.images.length > 0 && (
                <div className="space-y-2">
                    <p className="text-sm font-medium">Fotos (tocá una para marcarla y quitarla al guardar)</p>
                    <div className="flex flex-wrap gap-3">
                        {listing.images.map((image, index) => {
                            const marked = removed.includes(image.id)
                            return (
                                <button
                                    key={image.id}
                                    type="button"
                                    onClick={() => toggleImage(image.id)}
                                    aria-pressed={marked}
                                    className={cn(
                                        "relative h-[90px] w-[120px] overflow-hidden rounded-sm border-2 bg-stone-100",
                                        marked ? "border-destructive" : "border-transparent",
                                    )}
                                >
                                    <Image
                                        loader={cloudinaryCardLoader}
                                        src={image.publicId}
                                        alt=""
                                        fill
                                        sizes="120px"
                                        className={cn("object-cover", marked && "opacity-40")}
                                    />
                                    {index === 0 && !marked && (
                                        <span className="absolute left-1 top-1 rounded-sm bg-stone-900 px-1.5 text-[10px] font-semibold text-white">
                                            Portada
                                        </span>
                                    )}
                                    {marked && (
                                        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-destructive">
                                            Se quita
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}

            <Button type="submit" className="rounded-sm" disabled={!dirty || pending}>
                {pending ? "Guardando…" : "Guardar cambios"}
            </Button>
        </form>
    )
}