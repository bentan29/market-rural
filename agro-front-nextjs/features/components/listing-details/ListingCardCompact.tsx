"use client"

import Image from "next/image"
import Link from "next/link"
import { CrownIcon, Location01Icon, TractorIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Badge } from "@/components/ui/badge"
import { COUNTRY_NAMES } from "@/features/constants/catalog/countries"
import { priceLabel } from "@/features/helpers/listing-price"
import { listingSummary } from "@/features/helpers/listing-summary"
import { cloudinaryCardLoader } from "@/lib/cloudinary"
import type { ListingType } from "@/lib/types/listing.type"
import { cn } from "@/lib/utils"

const OPERATION = {
    SALE: { label: "Venta", className: "bg-stone-950 text-white" },
    RENT: { label: "Alquiler", className: "bg-blue-950 text-white" },
} as const

const RENT_PERIOD = { DAY: "/ día", WEEK: "/ semana", MONTH: "/ mes" } as const

//- Versión resumida para carruseles: foto, título, precio y lo esencial. Sin perfil del vendedor
export function ListingCardCompact({ listing }: { listing: ListingType }) {
    const { slug, title, operation, rentPeriod, price, location, featured, coverImageId, country } = listing

    const op = OPERATION[operation]
    const countryLabel = country ? COUNTRY_NAMES.get(country) ?? country : null

    //- Año y el primer dato propio del tipo (horas, km, ancho...)
    const details = listingSummary(listing, 2)

    return (
        <Link
            href={`/maquinaria/${slug}`}
            aria-label={`Ver publicación: ${title}`}
            className={cn(
                "group block overflow-hidden rounded-sm border border-stone-200 bg-white",
                "transition-colors hover:border-stone-300",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            )}
        >
            <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                {coverImageId ? (
                    <Image
                        loader={cloudinaryCardLoader}
                        src={coverImageId}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 80vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-stone-300">
                        <HugeiconsIcon icon={TractorIcon} size={40} strokeWidth={1.2} />
                    </div>
                )}

                <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
                    <Badge className={cn("rounded-sm border-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider", op.className)}>
                        {op.label}
                    </Badge>
                    {featured && (
                        <Badge className="rounded-sm border-0 bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400">
                            <HugeiconsIcon icon={CrownIcon} strokeWidth={2} />
                            Destacada
                        </Badge>
                    )}
                </div>
            </div>

            <div className="space-y-1.5 p-3">
                <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug tracking-tight transition-colors group-hover:text-emerald-800">
                    {title}
                </h3>

                <p
                    className={cn(
                        "truncate font-bold tabular-nums tracking-tight",
                        price === null ? "text-sm text-stone-600" : "text-lg",
                    )}
                >
                    {priceLabel(price)}
                    {operation === "RENT" && rentPeriod && price !== null && (
                        <span className="ml-1 text-xs font-medium text-stone-500">{RENT_PERIOD[rentPeriod]}</span>
                    )}
                </p>

                <div className="flex min-w-0 items-center gap-1.5 text-xs text-stone-500">
                    <span className="shrink-0 tabular-nums">{details}</span>
                    <span aria-hidden className="size-1 shrink-0 rounded-full bg-stone-300" />
                    <HugeiconsIcon icon={Location01Icon} size={13} strokeWidth={1.8} className="shrink-0" />
                    <span className="truncate">{[location, countryLabel].filter(Boolean).join(", ")}</span>
                </div>
            </div>
        </Link>
    )
}