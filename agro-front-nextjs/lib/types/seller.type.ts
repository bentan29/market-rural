export type PreviousSeller = {
    displayName: string
    about: string | null
    whatsapp: string | null
    // website: string | null
    country: string
    location: string
    cancelledAt: string | null
    listingsCount: number
    logoPublicId?: string | null
    bannerPublicId?: string | null
}


export type PublicSeller = {
    displayName: string
    slug: string
    avatarUrl: string | null
    about: string | null
    whatsapp: string
    // website: string | null
    country: string
    location: string
    createdAt: string
    listingsCount: number
    logoPublicId?: string | null
    bannerPublicId?: string | null
}