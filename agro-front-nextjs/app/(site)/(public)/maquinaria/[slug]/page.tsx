import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import {
    Calendar03Icon,
    DashboardSpeed01Icon,
    FlashIcon,
    Location01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Badge } from "@/components/ui/badge"
import { CATALOG_COUNTRIES } from "@/features/constants/catalog/countries"
import { getMachineLabel } from "@/features/constants/products/type-machine.constant"
import {
    formatSpecValue,
    getSpecProfile,
    SPEC_FIELDS,
} from "@/features/constants/products/machine-specs.constant"
import { getListingDetails } from "@/features/actions/public/listings/get-listing-detail"
import { telUrl, whatsappUrl } from "@/features/helpers/contact-phone"
import { ContactForm } from "@/features/components/listing-details/ContactForm"
import { MoreFromSeller } from "@/features/components/listing-details/MoreFromSeller"
import { ListingGallery } from "@/features/components/listings/ListingGallery"
import { JsonLd } from "@/features/components/seo/JsonLd"
import { createMetadata } from "@/features/constants/site/seo"
import { SITE_URL } from "@/features/constants/site/url"
import { cloudinaryUrl } from "@/lib/cloudinary"
import { PRICE_CURRENCY } from "@/features/helpers/format-price"
import { ShareButton } from "@/features/components/global/share/ShareButton"
import { cloudinaryFromPublicId } from "@/features/helpers/share"
import { ListingDetailSkeleton } from "@/features/components/listing-details/ListingDetailSkeleton"
import { priceLabel } from "@/features/helpers/listing-price"
import { SellerAvatar } from "@/features/components/listing-details/SellerAvatar"


const SLUG_REGEX = /^[a-z0-9-]{1,120}$/

const CONDITION_LABEL = { NEW: "Nueva", USED: "Usada" } as const
const RENT_PERIOD_LABEL = { DAY: "por día", WEEK: "por semana", MONTH: "por mes" } as const

//- Los datos sin ícono propio se muestran solo con su nombre
type SpecRow = { icon?: IconSvgElement; label: string; value: string }

const SPEC_ICONS: Partial<Record<string, IconSvgElement>> = {
    mileage: DashboardSpeed01Icon,
    threshingHours: DashboardSpeed01Icon,
    powerKva: FlashIcon,
}

type Props = {
    params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const listing = SLUG_REGEX.test(slug) ? await getListingDetails(slug) : null

    if (!listing) return { title: "Publicación no encontrada", robots: { index: false } }

    const country = CATALOG_COUNTRIES.find((c) => c.code === listing.country)
    const operation = listing.operation === "RENT" ? "alquiler" : "venta"
    const place = [listing.location, country?.name].filter(Boolean).join(", ")

    //- Sin "| Corbench": el template del layout (y el helper) ya lo agregan
    const title = `${listing.title} en ${operation}${country ? ` en ${country.name}` : ""}`

    //- Empieza con lo que más busca la gente (qué es, para qué operación y dónde) y sigue con la descripción del vendedor
    const description = `${getMachineLabel(listing.machineType)} en ${operation}, ${place}.${listing.description ? ` ${listing.description}` : ""}`
        .replace(/\s+/g, " ")
        .slice(0, 155)
        .trimEnd()

    return createMetadata({
        title,
        description,
        path: `/maquinaria/${listing.slug}`,
        image: listing.images[0] ? cloudinaryUrl(listing.images[0].publicId) : undefined,
    })
}

async function ListingDetail({ params }: Props) {
    const { slug } = await params
    if (!SLUG_REGEX.test(slug)) notFound()

    const listing = await getListingDetails(slug)
    if (!listing) notFound()

    const { seller } = listing
    const country = CATALOG_COUNTRIES.find((c) => c.code === listing.country)
    const category = getMachineLabel(listing.machineType)

    const hasPrice = listing.price !== null
    const price = priceLabel(listing.price)

    const waText = `Hola ${seller.displayName}, vi "${listing.title}" en Corbench y me interesa.`
    const wa = seller.whatsapp ? whatsappUrl(seller.whatsapp, seller.country, waText) : null
    const tel = telUrl(seller.whatsapp, seller.country)

    //- Qué datos tiene este tipo de máquina (horas, potencia y campos propios)
    const profile = getSpecProfile(listing.machineType)

    const specs: SpecRow[] = [
        { icon: Calendar03Icon, label: "Año", value: String(listing.year) },
    ]

    if (listing.hours != null) {
        specs.push({
            icon: DashboardSpeed01Icon,
            label: profile.hours?.label ?? "Horas de uso",
            value: `${listing.hours.toLocaleString("es-UY")} h`,
        })
    }

    if (listing.horsepower != null) {
        specs.push({ icon: FlashIcon, label: "Potencia", value: `${listing.horsepower} HP` })
    }

    //- Datos propios del tipo: solo los que el vendedor completó
    for (const key of profile.fields) {
        const value = formatSpecValue(key, listing.specs?.[key])
        if (value === null) continue
        specs.push({ icon: SPEC_ICONS[key], label: SPEC_FIELDS[key].label, value })
    }

    specs.push({
        icon: Location01Icon,
        label: "Ubicación",
        value: [listing.location, country?.name].filter(Boolean).join(", "),
    })

    const url = `${SITE_URL}/maquinaria/${listing.slug}`
    const images = listing.images.slice(0, 5).map((image) => cloudinaryUrl(image.publicId))

    //- Datos estructurados para Google. Solo las ventas llevan "oferta": un alquiler no es un precio de venta
    const productLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: listing.title,
        ...(listing.description && { description: listing.description }),
        url,
        category,
        ...(images.length > 0 && { image: images }),
        ...(listing.operation === "SALE" && hasPrice && {
            offers: {
                "@type": "Offer",
                url,
                price: listing.price,
                priceCurrency: PRICE_CURRENCY,
                availability: "https://schema.org/InStock",
                itemCondition:
                    listing.condition === "NEW"
                        ? "https://schema.org/NewCondition"
                        : "https://schema.org/UsedCondition",
                seller: { "@type": "Organization", name: seller.displayName },
            },
        }),
    }

    //- Es el mismo recorrido que se ve en pantalla: Google lo muestra en el resultado en lugar de la URL
    const breadcrumbLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: "Maquinarias", item: `${SITE_URL}/maquinarias` },
            ...(country
                ? [{ "@type": "ListItem", position: 2, name: country.name, item: `${SITE_URL}/maquinarias/${country.slug}` }]
                : []),
            { "@type": "ListItem", position: country ? 3 : 2, name: listing.title },
        ],
    }

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8">
            <JsonLd data={productLd} />
            <JsonLd data={breadcrumbLd} />

            <nav aria-label="Ruta" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Link href="/maquinarias" className="hover:text-foreground hover:underline">Maquinarias</Link>
                {country && (
                    <>
                        <span aria-hidden>/</span>
                        <Link href={`/maquinarias/${country.slug}`} className="hover:text-foreground hover:underline">
                            {country.name}
                        </Link>
                    </>
                )}
                <span aria-hidden>/</span>
                <span className="truncate text-foreground">{listing.title}</span>
            </nav>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">

                {/* Columna principal */}
                <div className="min-w-0 space-y-8">
                    <ListingGallery
                        images={listing.images}
                        title={listing.title}
                    />

                    <header className="space-y-3">
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-stone-500">
                            {category}
                            <span aria-hidden className="size-1 rounded-full bg-orange-600" />
                            {CONDITION_LABEL[listing.condition]}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                className={
                                    listing.operation === "RENT"
                                        ? "rounded-sm border-0 bg-orange-600 font-semibold text-white"
                                        : "rounded-sm border-0 bg-stone-900 font-semibold text-white"
                                }
                            >
                                {listing.operation === "RENT" ? "Alquiler" : "Venta"}
                            </Badge>
                            {listing.featured && (
                                <Badge className="rounded-sm border-0 bg-amber-400 font-semibold text-stone-900 hover:bg-amber-400">
                                    Destacada
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight md:text-4xl">
                            {listing.title}
                        </h1>
                    </header>

                    <dl className="grid gap-x-8 sm:grid-cols-2">
                        {specs.map(({ icon, label, value }) => (
                            <div
                                key={label}
                                className="flex items-center justify-between gap-3 border-t border-dashed border-stone-200 py-3 text-sm"
                            >
                                <dt className="flex items-center gap-2 text-stone-500">
                                    {icon ? (
                                        <HugeiconsIcon icon={icon} size={16} strokeWidth={1.8} />
                                    ) : (
                                        <span aria-hidden className="size-4 shrink-0 grid place-items-center">
                                            <span className="size-1 rounded-full bg-stone-300" />
                                        </span>
                                    )}
                                    {label}
                                </dt>
                                <dd className="text-right font-medium tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    <section className="space-y-3">
                        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            Descripción
                        </h2>
                        {listing.description ? (
                            <p className="whitespace-pre-line leading-relaxed">{listing.description}</p>
                        ) : (
                            <p className="text-sm italic text-stone-400">Sin descripción</p>
                        )}
                    </section>
                </div>

                {/* Columna lateral: precio, vendedor y formulario */}
                <aside className="space-y-4 lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:self-start">

                    <div className="space-y-4 rounded-sm border border-stone-200 bg-white p-5">
                        <ShareButton
                            path={`/maquinaria/${listing.slug}`}
                            imageUrl={
                                listing.images[0]
                                    ? cloudinaryFromPublicId(listing.images[0].publicId, 1080, 1350)
                                    : undefined
                            }
                            text={`*${listing.title}*\n${hasPrice ? `${price}` : ""}${listing.location ? `${hasPrice ? " · " : ""}${listing.location}` : ""}\nMirala en Corbench:`}
                            className="w-full"
                        />

                        <div>
                            <p className="text-[10px] uppercase tracking-wide text-stone-500">
                                {listing.operation === "RENT" ? "Alquiler" : "Precio"}
                            </p>
                            <p className={hasPrice ? "text-3xl font-bold tabular-nums" : "text-2xl font-semibold text-stone-600"}>
                                {price}
                                {listing.operation === "RENT" && listing.rentPeriod && hasPrice && (
                                    <span className="ml-2 text-sm font-medium text-stone-500">
                                        {RENT_PERIOD_LABEL[listing.rentPeriod]}
                                    </span>
                                )}
                            </p>
                        </div>

                        <div className="border-t border-dashed border-stone-200 pt-4">
                            <p className="mb-2 text-[10px] uppercase tracking-wide text-stone-500">Publicado por</p>
                            <div className="flex items-center gap-3">
                                <SellerAvatar
                                    name={seller.displayName}
                                    logoPublicId={seller.logoPublicId}
                                />
                                <div className="min-w-0">
                                    <Link
                                        href={`/agente/${seller.slug}`}
                                        className="block truncate font-semibold underline-offset-4 hover:underline"
                                    >
                                        {seller.displayName}
                                    </Link>
                                    <p className="truncate text-sm text-stone-500">{seller.location}</p>
                                </div>
                            </div>
                        </div>

                        {(wa || tel) && (
                            <div className="flex flex-wrap gap-2">
                                {wa && (
                                    <a
                                        href={wa}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-10 flex-1 items-center justify-center rounded-sm bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
                                    >
                                        WhatsApp
                                    </a>
                                )}
                                {tel && (
                                    <a
                                        href={tel}
                                        className="inline-flex h-10 flex-1 items-center justify-center rounded-sm border border-stone-300 px-4 text-sm font-semibold hover:bg-stone-50"
                                    >
                                        Llamar
                                    </a>
                                )}
                            </div>
                        )}

                    </div>

                    <ContactForm
                        slug={listing.slug}
                        listingTitle={listing.title}
                        sellerName={seller.displayName}
                    />
                </aside>
            </div>

            {/* Más publicaciones del mismo vendedor: no aparece si no tiene otras */}
            <Suspense fallback={null}>
                <MoreFromSeller
                    slug={listing.slug}
                    sellerSlug={seller.slug}
                    sellerName={seller.displayName}
                />
            </Suspense>
        </div>
    )
}

export default function MaquinariaPage(props: Props) {
    return (
        <Suspense fallback={<ListingDetailSkeleton />}>
            <ListingDetail {...props} />
        </Suspense>
    )
}