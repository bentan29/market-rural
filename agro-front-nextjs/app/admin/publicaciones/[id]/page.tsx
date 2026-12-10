import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getAdminListing } from "@/features/actions/admin/listings/admin-listings.queries"
import { formatPrice } from "@/features/helpers/format-price"

import { cn } from "@/lib/utils"
import { STATUS_BADGE } from "@/features/components/admin/listing/AdminListingsTable"
import { ListingAdminActions } from "@/features/components/admin/listing/ListingAdminActions"
import { ListingEditForm } from "@/features/components/admin/listing/ListingEditForm"
import { LISTING_STATUS_LABEL } from "@/lib/interfaces/admin/admin-listing.interface"

const fmt = (date: string | null) =>
    date ? new Date(date).toLocaleString("es-UY", { dateStyle: "short", timeStyle: "short" }) : "—"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3 rounded-sm border bg-white p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
            {children}
        </section>
    )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 border-t border-dashed py-2 text-sm first:border-t-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
        </div>
    )
}

async function ListingDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const result = await getAdminListing(id)

    if (!result.ok) {
        if (result.status === 401) redirect(`/login?next=/admin/publicaciones/${id}`)
        if (result.status === 404) notFound()
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const listing = result.data

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold">{listing.title}</h1>
                    <p className="text-sm text-muted-foreground">
                        {formatPrice(listing.price)} · {listing.operation === "RENT" ? "Alquiler" : "Venta"} · {listing.location}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Badge className={cn("rounded-sm font-semibold", STATUS_BADGE[listing.status])}>
                            {LISTING_STATUS_LABEL[listing.status]}
                        </Badge>
                        {listing.featured && (
                            <Badge className="rounded-sm border-0 bg-amber-400 font-semibold text-stone-900 hover:bg-amber-400">
                                Destacada
                            </Badge>
                        )}
                    </div>
                </div>

                <div className="flex gap-2">
                    {listing.status === "PUBLISHED" && (
                        <Link
                            href={`/maquinaria/${listing.slug}`}
                            target="_blank"
                            className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}
                        >
                            Ver en el sitio
                        </Link>
                    )}
                    <Link href="/admin/publicaciones" className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}>
                        Volver
                    </Link>
                </div>
            </div>

            <Block title="Acciones">
                <ListingAdminActions
                    key={`${listing.status}-${listing.featured}`}
                    id={listing.id}
                    status={listing.status}
                    operation={listing.operation}
                    featured={listing.featured}
                />
            </Block>

            <Block title="Editar publicación">
                <ListingEditForm key={listing.updatedAt} listing={listing} />
            </Block>

            <div className="grid gap-6 lg:grid-cols-2">
                <Block title="Vendedor">
                    <dl>
                        <Row
                            label="Nombre"
                            value={
                                <Link href={`/admin/usuarios/${listing.seller.userId}`} className="underline-offset-4 hover:underline">
                                    {listing.seller.displayName}
                                </Link>
                            }
                        />
                        <Row label="Email" value={listing.seller.email} />
                        <Row label="Estado" value={listing.seller.deletedAt ? "Dado de baja" : "Activo"} />
                        <Row
                            label="Otras publicaciones"
                            value={
                                <Link href={`/admin/publicaciones?seller=${listing.seller.id}`} className="underline-offset-4 hover:underline">
                                    Ver todas
                                </Link>
                            }
                        />
                    </dl>
                </Block>

                <Block title="Datos">
                    <dl>
                        <Row label="Creada" value={fmt(listing.createdAt)} />
                        <Row label="Última edición" value={fmt(listing.updatedAt)} />
                        <Row label="Destacada hasta" value={listing.featured ? fmt(listing.featuredUntil) : "—"} />
                        <Row label="Favoritos" value={listing.counts.favorites} />
                        <Row label="Consultas" value={listing.counts.inquiries} />
                        <Row label="Enlace" value={`/maquinaria/${listing.slug}`} />
                    </dl>
                </Block>
            </div>
        </div>
    )
}

export default function AdminListingPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="pb-10">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <ListingDetail params={params} />
            </Suspense>
        </div>
    )
}