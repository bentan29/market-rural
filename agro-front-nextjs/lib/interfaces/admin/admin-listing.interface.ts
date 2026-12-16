export type AdminListingStatus = "DRAFT" | "PUBLISHED" | "PAUSED" | "SOLD" | "RENTED" | "EXPIRED"

export const ADMIN_LISTING_STATUSES: AdminListingStatus[] = [
    "PUBLISHED", "PAUSED", "DRAFT", "SOLD", "RENTED", "EXPIRED",
]

export const LISTING_STATUS_LABEL: Record<AdminListingStatus, string> = {
    DRAFT: "Borrador",
    PUBLISHED: "Publicada",
    PAUSED: "Pausada",
    SOLD: "Vendida",
    RENTED: "Alquilada",
    EXPIRED: "Vencida",
}

//- Datos extra según el tipo de máquina (horas de trilla, kilometraje, ancho...)
export type AdminListingSpecs = Record<string, number | string | boolean>

export type AdminListingRow = {
    id: string
    slug: string
    title: string
    operation: "SALE" | "RENT"
    rentPeriod: "DAY" | "WEEK" | "MONTH" | null
    condition: "NEW" | "USED"
    price: number | null
    machineType: string
    year: number
    location: string
    country: string | null
    status: AdminListingStatus
    featured: boolean
    createdAt: string
    coverImageId: string | null
    seller: {
        id: string
        displayName: string
        slug: string
        deletedAt: string | null
        email: string
    }
    counts: { favorites: number; inquiries: number }
}

export type AdminListingsResponse = {
    items: AdminListingRow[]
    total: number
    page: number
    totalPages: number
}

export type AdminListingDetail = Omit<AdminListingRow, "coverImageId" | "seller"> & {
    hours: number | null
    horsepower: number | null
    specs: AdminListingSpecs | null
    description: string | null
    featuredUntil: string | null
    updatedAt: string
    images: { id: string; publicId: string; width: number; height: number }[]
    seller: {
        id: string
        userId: string
        displayName: string
        slug: string
        deletedAt: string | null
        email: string
    }
}