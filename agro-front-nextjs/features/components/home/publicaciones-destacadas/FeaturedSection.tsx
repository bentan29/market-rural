import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { ArrowRight01Icon, CrownIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { getFeaturedListings } from "@/features/actions/public/listings/get-featured-listings"
import { cn } from "@/lib/utils"
import { ListingCardFeatured } from "../../listings/featured/ListingCardFeatured"

//- Ajustá la ruta si tu catálogo no está en /maquinarias
const CATALOG_HREF = "/maquinarias"

//- 8 = dos filas completas de 4 en escritorio (el backend admite hasta 12)
const FEATURED_COUNT = 8

const WRAPPER = "mx-auto w-full max-w-7xl px-6 md:px-16"

//- ESPACIOS: tocá solo estas constantes para subir o bajar el aire de la sección
//- Aire arriba y abajo de toda la sección
const SECTION_Y = "py-12 md:py-16"
//- Aire entre la línea del título y las tarjetas
const HEADER_GAP = "mb-8 md:mb-10"

const seeAll =
    "inline-flex h-11 items-center gap-2 rounded-sm bg-brand px-5 text-sm font-semibold text-brand-foreground outline-none transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-lime-400/60"

async function FeaturedItems() {

    //- Marca este componente como "se resuelve al abrir la página": sale del HTML que se arma al compilar
    //- y el build ya no necesita que el backend esté despierto. El caché de "minutos" sigue funcionando en ejecución
    await connection()

    try {
        const listings = await getFeaturedListings(FEATURED_COUNT)

        //- Sin destacadas no se muestra la sección (mejor nada que un hueco)
        if (listings.length === 0) return null

        return (
            <section aria-labelledby="featured-title" className={cn("w-full bg-white", SECTION_Y)}>
                <div className={WRAPPER}>

                    {/* Fila del título: corona dorada + título a la izquierda, botón a la derecha.
                        Debajo, una línea fina con un tramo lima que marca la marca */}
                    <header
                        className={cn(
                            "relative flex flex-col gap-5 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between",
                            HEADER_GAP,
                        )}
                    >
                        <span aria-hidden className="absolute -bottom-px left-0 h-0.5 w-28 bg-lime-500" />

                        <div className="flex items-center gap-4">
                            <span
                                aria-hidden
                                className="grid size-11 shrink-0 place-items-center rounded-sm bg-linear-to-br from-yellow-200 via-amber-300 to-amber-400 text-stone-950 shadow-md shadow-amber-400/30 md:size-12"
                            >
                                <HugeiconsIcon icon={CrownIcon} size={24} strokeWidth={1.8} />
                            </span>

                            <h2
                                id="featured-title"
                                className="text-balance text-3xl font-extrabold leading-none tracking-tight text-stone-900 md:text-4xl lg:text-5xl"
                            >
                                Maquinarias{" "}
                                {/* Marcador dorado detrás de la palabra */}
                                <span className="bg-linear-to-b from-transparent from-62% to-amber-300 to-62% box-decoration-clone px-1">
                                    destacadas
                                </span>
                            </h2>
                        </div>

                        {/* En el celular el botón va al final de la lista */}
                        <Link href={CATALOG_HREF} className={cn(seeAll, "hidden shrink-0 sm:inline-flex")}>
                            Ver todo el catálogo
                            <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
                        </Link>
                    </header>

                    {/* Celular: carrusel horizontal con imán. Desde sm: filas que se envuelven y quedan centradas
                        (con 2 o 3 destacadas no quedan pegadas a la izquierda).
                        lg:max-xl: con 3 columnas se ocultan la 7.ª y la 8.ª para no dejar la última fila a medias */}
                    <ul
                        className={cn(
                            "-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-6 pt-3",
                            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                            "sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0",
                            "lg:max-xl:[&>li:nth-child(n+7)]:hidden",
                        )}
                    >
                        {listings.map((listing) => (
                            <li
                                key={listing.id}
                                className={cn(
                                    //- Ancho de cada tarjeta = ancho de su columna menos el reparto del gap (gap-5 = 1.25rem)
                                    "w-[82%] max-w-80 shrink-0 snap-start sm:max-w-none sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] xl:w-[calc(25%-0.9375rem)] [&>*]:h-full",
                                    //- Marco dorado: distingue la destacada de una publicación común
                                    "rounded-sm ring-1 ring-amber-400/70",
                                    "shadow-lg shadow-stone-900/10",
                                    "transition-all duration-300 hover:-translate-y-1 hover:ring-amber-400",
                                    "hover:shadow-xl hover:shadow-amber-500/20",
                                )}
                            >
                                <ListingCardFeatured listing={listing} />
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 sm:hidden">
                        <Link href={CATALOG_HREF} className={cn(seeAll, "w-full justify-center")}>
                            Ver todo el catálogo
                            <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
                        </Link>
                    </div>
                </div>
            </section>
        )
    } catch (error) {
        console.error("FeaturedItems:", error)
        return null
    }
}

//- Misma forma que la sección real: la página no salta cuando llegan los datos
function FeaturedSkeleton() {
    return (
        <div aria-hidden className={cn("w-full bg-white", SECTION_Y)}>
            <div className={WRAPPER}>
                <div className={cn("flex items-center gap-4 border-b border-stone-200 pb-6", HEADER_GAP)}>
                    <div className="size-11 animate-pulse rounded-sm bg-stone-200 md:size-12" />
                    <div className="h-9 w-72 animate-pulse rounded-sm bg-stone-200 md:h-12 md:w-96" />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="overflow-hidden rounded-sm border border-stone-200 bg-white shadow-lg shadow-stone-900/5">
                            <div className="aspect-4/3 animate-pulse bg-stone-200" />
                            <div className="space-y-3 p-4">
                                <div className="h-3 w-24 animate-pulse rounded-xs bg-stone-200" />
                                <div className="h-5 w-full animate-pulse rounded-xs bg-stone-200" />
                                <div className="h-5 w-2/3 animate-pulse rounded-xs bg-stone-200" />
                                <div className="h-8 w-32 animate-pulse rounded-xs bg-stone-200" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export function FeaturedSection() {
    return (
        <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedItems />
        </Suspense>
    )
}