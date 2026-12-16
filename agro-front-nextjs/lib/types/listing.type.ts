export type ListingStatus = 'DRAFT' | 'PUBLISHED' | 'PAUSED' | 'SOLD' | 'RENTED' | 'EXPIRED'
export type ListingOperation = 'SALE' | 'RENT'

//- Datos extra según el tipo de máquina (horas de trilla, kilometraje, ancho...)
export type ListingSpecs = Record<string, number | string | boolean>

export type ListingType = {
  id: string
  slug: string
  title: string
  operation: 'SALE' | 'RENT'
  rentPeriod: 'DAY' | 'WEEK' | 'MONTH' | null
  condition: 'NEW' | 'USED'
  price: number | null
  machineType: string
  horsepower: number | null
  featured: boolean //- True o false si la marcamos como featured "destacada"
  featuredUntil: string | null
  year: number
  hours: number | null
  specs?: ListingSpecs | null
  location: string
  status: ListingStatus
  country: string | null
  createdAt: string
  seller?: {
    displayName: string | null
    slug: string | null
  } | null

  coverImageId: string | null ///------------ imagen
}

export type ListingsResponse = {
  items: ListingType[]
  total: number
  page: number
  totalPages: number
}

//- Lo que trae GET /listings/myListings/:id (todos los campos editables)
export type MyListingDetail = ListingType & {
  horsepower: number | null
  description: string | null
  images: {
    id: string;
    publicId: string;
    width: number;
    height: number
  }[]
}


export type PublicListingDetail = Omit<ListingType, 'seller'> & {
  description: string | null
  images: {
    publicId: string;
    width: number;
    height: number
  }[]
  seller: {
    displayName: string
    slug: string
    avatarUrl: string | null
    whatsapp: string
    // website: string | null
    country: string
    location: string
  }
}