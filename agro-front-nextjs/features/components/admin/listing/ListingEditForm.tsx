"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import Image from "next/image"
import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import {
    getAdminImageSignatureAction,
    updateAdminListingAction,
    type AdminImageSignature,
    type AdminListingUpdate,
    type AdminNewImage,
} from "@/features/actions/admin/listings/admin-listings.actions"
import { CATALOG_COUNTRIES } from "@/features/constants/catalog/countries"
import { cloudinaryCardLoader } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"
import { AdminListingDetail } from "@/lib/interfaces/admin/admin-listing.interface"

const field =
    "h-10 w-full rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

//- Tienen que coincidir con el formulario del vendedor (MAX_LISTING_IMAGES del backend). Si ponés una mayor, el backend la rechaza
const MAX_IMAGES = 12
const MAX_FILE_MB = 10
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

const toNumber = (value: string) => (value.trim() === "" ? null : Number(value))

type NewPhoto = { key: string; file: File; preview: string }

//- Sube una foto directo a Cloudinary con los datos firmados por el backend
async function uploadToCloudinary(file: File, sig: AdminImageSignature): Promise<AdminNewImage> {
    const data = new FormData()
    data.append("file", file)
    data.append("api_key", sig.apiKey)
    data.append("timestamp", String(sig.timestamp))
    data.append("signature", sig.signature)
    data.append("folder", sig.folder)
    data.append("tags", sig.tags)
    data.append("allowed_formats", sig.allowed_formats)
    data.append("transformation", sig.transformation)

    const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
        method: "POST",
        body: data,
    })
    if (!res.ok) throw new Error("No se pudo subir una de las fotos")

    const json = (await res.json()) as {
        public_id: string
        version: number
        signature: string
        width: number
        height: number
    }

    return {
        publicId: json.public_id,
        version: json.version,
        signature: json.signature,
        width: json.width,
        height: json.height,
    }
}

export function ListingEditForm({ listing }: { listing: AdminListingDetail }) {

    const [pending, startTransition] = useTransition()
    const [removed, setRemoved] = useState<string[]>([])
    const [photos, setPhotos] = useState<NewPhoto[]>([])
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

    //- Libera las vistas previas al salir de la pantalla
    const photosRef = useRef<NewPhoto[]>([])
    useEffect(() => {
        photosRef.current = photos
    }, [photos])
    useEffect(() => {
        return () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.preview))
    }, [])

    const keptCount = listing.images.length - removed.length
    const freeSlots = MAX_IMAGES - keptCount - photos.length

    const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm({ ...form, [key]: e.target.value })

    function toggleImage(id: string) {
        setRemoved((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]))
    }

    function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
        const picked = Array.from(e.target.files ?? [])
        e.target.value = "" // permite elegir la misma foto otra vez

        const valid: File[] = []
        let rejected = 0
        for (const file of picked) {
            const okType = ACCEPTED_TYPES.includes(file.type)
            const okSize = file.size <= MAX_FILE_MB * 1024 * 1024
            if (okType && okSize) valid.push(file)
            else rejected++
        }

        const accepted = valid.slice(0, Math.max(0, freeSlots))
        const overflow = valid.length - accepted.length

        if (rejected > 0) {
            toast.add({ type: "error", description: `Solo se aceptan JPG, PNG o WebP de hasta ${MAX_FILE_MB} MB` })
        }
        if (overflow > 0) {
            toast.add({ type: "error", description: `Una publicación puede tener hasta ${MAX_IMAGES} fotos` })
        }

        setPhotos((list) => [
            ...list,
            ...accepted.map((file) => ({
                key: `${file.name}-${file.size}-${crypto.randomUUID()}`,
                file,
                preview: URL.createObjectURL(file),
            })),
        ])
    }

    function removePhoto(key: string) {
        setPhotos((list) => {
            const photo = list.find((p) => p.key === key)
            if (photo) URL.revokeObjectURL(photo.preview)
            return list.filter((p) => p.key !== key)
        })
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
            //- 1) Fotos nuevas: firma del backend y subida directa a Cloudinary
            if (photos.length > 0) {
                try {
                    const signature = await getAdminImageSignatureAction(listing.id)
                    if (!signature.ok) {
                        toast.add({ type: "error", description: signature.message })
                        return
                    }
                    body.newImages = await Promise.all(photos.map((photo) => uploadToCloudinary(photo.file, signature.data)))
                } catch (error) {
                    toast.add({
                        type: "error",
                        description: error instanceof Error ? error.message : "No se pudieron subir las fotos",
                    })
                    return
                }
            }

            //- 2) Guardar la publicación con la prueba de subida
            const result = await updateAdminListingAction(listing.id, body)
            toast.add({
                type: result.ok ? "success" : "error",
                description: result.ok ? "Cambios guardados" : result.message,
            })

            if (result.ok) {
                setRemoved([])
                photos.forEach((photo) => URL.revokeObjectURL(photo.preview))
                setPhotos([])
            }
        })
    }

    const dirty =
        removed.length > 0 ||
        photos.length > 0 ||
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

            <div className="space-y-2">
                <p className="text-sm font-medium">
                    Agregar fotos{" "}
                    <span className="font-normal text-muted-foreground">
                        ({Math.max(0, keptCount + photos.length)} de {MAX_IMAGES})
                    </span>
                </p>

                {photos.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                        {photos.map((photo) => (
                            <button
                                key={photo.key}
                                type="button"
                                onClick={() => removePhoto(photo.key)}
                                aria-label="Quitar esta foto nueva"
                                className="group relative h-[90px] w-[120px] overflow-hidden rounded-sm border-2 border-lime-500 bg-stone-100"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={photo.preview} alt="" className="size-full object-cover" />
                                <span className="absolute left-1 top-1 rounded-sm bg-lime-500 px-1.5 text-[10px] font-semibold text-stone-900">
                                    Nueva
                                </span>
                                <span className="absolute inset-0 hidden items-center justify-center bg-black/50 text-xs font-semibold text-white group-hover:flex group-focus-visible:flex">
                                    Quitar
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                <label
                    className={cn(
                        buttonVariants({ variant: "outline" }),
                        "cursor-pointer rounded-sm",
                        (freeSlots <= 0 || pending) && "pointer-events-none opacity-50",
                    )}
                >
                    <input
                        type="file"
                        multiple
                        accept={ACCEPTED_TYPES.join(",")}
                        className="sr-only"
                        disabled={freeSlots <= 0 || pending}
                        onChange={onPickFiles}
                    />
                    Elegir fotos
                </label>
                <p className="text-xs text-muted-foreground">
                    JPG, PNG o WebP de hasta {MAX_FILE_MB} MB. Se suben al guardar los cambios.
                </p>
            </div>

            <Button type="submit" className="rounded-sm" disabled={!dirty || pending}>
                {pending ? "Guardando…" : "Guardar cambios"}
            </Button>
        </form>
    )
}