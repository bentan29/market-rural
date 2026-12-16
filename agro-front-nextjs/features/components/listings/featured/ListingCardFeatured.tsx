"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight01Icon, CrownIcon, Location01Icon, TractorIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Badge } from "@/components/ui/badge"
import { COUNTRY_NAMES } from "@/features/constants/catalog/countries"
import { getMachineLabel } from "@/features/constants/products/type-machine.constant"
import { priceLabel } from "@/features/helpers/listing-price"
import { listingSummary } from "@/features/helpers/listing-summary"
import { cloudinaryCardLoader } from "@/lib/cloudinary"
import type { ListingType } from "@/lib/types/listing.type"
import { cn } from "@/lib/utils"

const CONDITION_LABEL = { NEW: "Nueva", USED: "Usada" } as const

const OPERATION = {
    SALE: { label: "Venta", className: "bg-stone-950 text-white" },
    RENT: { label: "Alquiler", className: "bg-blue-950 text-white" },
} as const

const RENT_PERIOD = { DAY: "/ día", WEEK: "/ semana", MONTH: "/ mes" } as const

//- Card para las destacadas del home: más aire, precio protagonista y sin ficha técnica ni perfil del vendedor
export function ListingCardFeatured({ listing }: { listing: ListingType }) {
    const { slug, title, operation, rentPeriod, condition, price, machineType, location, coverImageId, country } = listing

    const op = OPERATION[operation]
    const countryLabel = country ? COUNTRY_NAMES.get(country) ?? country : null

    //- Año y los datos principales del tipo de máquina
    const details = listingSummary(listing, 3)

    return (
        <Link
            href={`/maquinaria/${slug}`}
            aria-label={`Ver publicación destacada: ${title}`}
            className={cn(
                "group block overflow-hidden rounded-sm border border-stone-200 bg-white",
                "transition-colors hover:border-amber-400",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            )}
        >
            {/* Franja que distingue a las destacadas */}
            <div aria-hidden className="h-1 bg-amber-400" />

            <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                {coverImageId ? (
                    <Image
                        loader={cloudinaryCardLoader}
                        src={coverImageId}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-stone-300">
                        <HugeiconsIcon icon={TractorIcon} size={52} strokeWidth={1.2} />
                    </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/50 to-transparent" />

                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                    <Badge className="rounded-sm border-0 bg-amber-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400">
                        <HugeiconsIcon icon={CrownIcon} strokeWidth={2} />
                        Destacada
                    </Badge>
                    <Badge className={cn("rounded-sm border-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", op.className)}>
                        {op.label}
                    </Badge>
                </div>

                <div className="absolute bottom-3 left-3 flex items-center gap-2 text-white">
                    <span className="text-xs font-semibold uppercase tracking-wider">{getMachineLabel(machineType)}</span>
                    <span aria-hidden className="size-1 rounded-full bg-lime-400" />
                    <span className="text-xs text-white/85">{CONDITION_LABEL[condition]}</span>
                </div>
            </div>

            <div className="space-y-3 p-4">
                <h3 className="line-clamp-2 min-h-12 text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-emerald-800">
                    {title}
                </h3>

                <div className="flex min-w-0 items-center gap-1.5 text-xs text-stone-500">
                    <HugeiconsIcon icon={Location01Icon} size={15} strokeWidth={1.8} className="shrink-0" />
                    <span className="truncate">{[location, countryLabel].filter(Boolean).join(", ")}</span>
                </div>

                <div className="flex items-end justify-between gap-3 border-t border-dashed border-stone-200 pt-3">
                    <div className="min-w-0">
                        <p
                            className={cn(
                                "truncate font-bold leading-none tracking-tight tabular-nums",
                                price === null ? "text-lg text-stone-600" : "text-2xl",
                            )}
                        >
                            {priceLabel(price)}
                            {operation === "RENT" && rentPeriod && price !== null && (
                                <span className="ml-1 text-xs font-medium text-stone-500">{RENT_PERIOD[rentPeriod]}</span>
                            )}
                        </p>
                        <p className="mt-1.5 truncate text-xs tabular-nums text-stone-500">{details}</p>
                    </div>

                    <span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-sm bg-stone-950 text-white transition-colors group-hover:bg-emerald-800"
                    >
                        <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.8} />
                    </span>
                </div>
            </div>
        </Link>
    )
}