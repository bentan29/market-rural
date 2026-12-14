import {
    formatSpecValue,
    getSpecProfile,
    type CardSlot,
} from "@/features/constants/products/machine-specs.constant"
import type { ListingType } from "@/lib/types/listing.type"

function slotValue(listing: ListingType, slot: CardSlot): string | null {
    if (slot === "year") return String(listing.year)
    if (slot === "hours") {
        return listing.hours != null ? `${listing.hours.toLocaleString("es-UY")} h` : null
    }
    if (slot === "horsepower") {
        return listing.horsepower != null ? `${listing.horsepower} HP` : null
    }
    return formatSpecValue(slot, listing.specs?.[slot])
}

//- Los primeros datos de la ficha del tipo que tengan valor: "2018 · 4.200 h · 3.100 h"
export function listingSummary(listing: ListingType, max = 2): string {
    return getSpecProfile(listing.machineType)
        .card.map((slot) => slotValue(listing, slot))
        .filter((value): value is string => value !== null)
        .slice(0, max)
        .join(" · ")
}