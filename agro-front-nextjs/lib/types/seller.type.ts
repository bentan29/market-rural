export type PreviousSeller = {
    displayName: string
    about: string | null
    whatsapp: string | null
    // website: string | null
    country: string
    location: string
    cancelledAt: string | null
    listingsCount: number
}

export type PublicSeller = {
    displayName: string
    slug: string
    logoPublicId: string | null
    //- El backend ya lo manda en null si el plan no lo permite o la suscripción venció
    bannerPublicId: string | null
    about: string | null
    whatsapp: string
    // website: string | null
    country: string
    location: string
    createdAt: string
    listingsCount: number
}

//- Perfil propio del vendedor (panel)
export type SellerProfile = {
    displayName: string
    slug: string
    logoPublicId: string | null
    bannerPublicId: string | null
    about: string | null
    whatsapp: string | null
    country: string
    location: string
    createdAt: string
    //- Su plan permite banner y la suscripción está vigente
    canUseBanner: boolean
}