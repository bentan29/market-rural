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

const WRAPPER = "relative mx-auto w-full max-w-7xl px-6 md:px-16"

//- ESPACIOS: tocá solo estas constantes para subir o bajar el aire de la sección
//- Aire arriba del título
const HEADER_TOP = "pt-10 md:pt-14"
//- Alto del encabezado por debajo del título. Tiene que ser mayor que lo que suben las tarjetas (OVERLAP):
//- la diferencia es lo que se ve de encabezado entre el título y las tarjetas
const HEADER_BOTTOM = "pb-28 md:pb-36"
//- Cuánto suben las tarjetas sobre el encabezado
const OVERLAP = "-mt-16 md:-mt-20"
//- Aire debajo de las tarjetas
const CARDS_BOTTOM = "pb-10 md:pb-14"

//- Los dos tonos claros. Para marcar más o menos la diferencia, tocá solo estas dos constantes
//- Encabezado: teal grisáceo suave (más oscuro arriba)
const HEADER_BG = "bg-linear-to-b from-[#c4ddd6] to-[#d9ebe6]"
//- Zona de tarjetas: gris claro neutro
const CARDS_BG = "bg-stone-100"

//- Borde lima de la marca, arriba y abajo de la sección (continúa el acento del hero). Más grueso: border-y-6
const SECTION_BORDER = "border-y-4 border-lime-400"

const seeAll =
    "inline-flex h-11 items-center gap-2 rounded-sm bg-brand px-5 text-sm font-semibold text-brand-foreground outline-none transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-lime-400/60"

//- Fondo del encabezado: un solo brillo blanco suave y la trama de puntos (sin mezclar colores)
function HeaderBackground() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-24 -top-32 size-120 rounded-full bg-white/40 blur-3xl" />
            <div className="absolute -right-32 top-1/3 size-100 rounded-full bg-teal-100/40 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,76,70,0.10)_1px,transparent_0)] bg-size-[22px_22px]" />
        </div>
    )
}

async function FeaturedItems() {

    //- Marca este componente como "se resuelve al abrir la página": sale del HTML que se arma al compilar
    //- y el build ya no necesita que el backend esté despierto. El caché de "minutos" sigue funcionando en ejecución
    await connection()

    try {
        const listings = await getFeaturedListings(FEATURED_COUNT)

        //- Sin destacadas no se muestra la sección (mejor nada que un hueco)
        if (listings.length === 0) return null

        return (
            <section aria-labelledby="featured-title" className={cn("w-full", SECTION_BORDER)}>

                {/* Encabezado: llega más abajo para que las tarjetas lo crucen */}
                <div className={cn("relative isolate overflow-hidden", HEADER_BG)}>
                    <HeaderBackground />

                    <div className={cn(WRAPPER, HEADER_TOP, HEADER_BOTTOM)}>
                        <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                            <div className="flex items-center gap-5 md:gap-8">
                                {/* Corona dorada (mismo amarillo que las etiquetas de las tarjetas) */}
                                <span
                                    aria-hidden
                                    className="grid size-16 shrink-0 place-items-center rounded-sm bg-linear-to-br from-yellow-200 via-amber-300 to-amber-400 text-stone-950 shadow-[0_10px_36px_-6px_rgba(251,191,36,0.55)] md:size-24"
                                >
                                    <HugeiconsIcon icon={CrownIcon} size={44} strokeWidth={1.8} className="md:size-14" />
                                </span>

                                <div className="space-y-3">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-teal-800 md:text-xs">
                                        Destacadas de hoy
                                    </p>

                                    <h2
                                        id="featured-title"
                                        className="text-balance text-2xl font-extrabold leading-none tracking-tight text-teal-950 md:text-4xl lg:text-5xl"
                                    >
                                        Maquinas{" "}
                                        <span className="text-lime-700">Destacadas</span>
                                    </h2>

                                    <span aria-hidden className="block h-1 w-28 rounded-full bg-amber-400" />
                                </div>
                            </div>

                            {/* En el celular el botón va al final de la lista */}
                            <Link href={CATALOG_HREF} className={cn(seeAll, "hidden shrink-0 sm:inline-flex")}>
                                Ver todo el catálogo
                                <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
                            </Link>
                        </header>
                    </div>
                </div>

                {/* Fondo gris claro: las tarjetas suben y cruzan el borde del encabezado */}
                <div className={CARDS_BG}>
                    <div className={cn(WRAPPER, OVERLAP, "z-10", CARDS_BOTTOM)}>

                        {/* Celular: carrusel horizontal con imán. Desde sm: grilla.
                            lg:max-xl: con 3 columnas se ocultan la 7.ª y la 8.ª para no dejar la última fila a medias */}
                        <ul
                            className={cn(
                                "-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-6 pt-3",
                                "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                                "sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0",
                                "lg:grid-cols-3 xl:grid-cols-4",
                                "lg:max-xl:[&>li:nth-child(n+7)]:hidden",
                            )}
                        >
                            {listings.map((listing) => (
                                <li
                                    key={listing.id}
                                    className={cn(
                                        "w-[82%] max-w-80 shrink-0 snap-start sm:w-auto sm:max-w-none [&>*]:h-full",
                                        //- Marco dorado: distingue la destacada de una publicación común
                                        "rounded-sm ring-1 ring-amber-400/70",
                                        "shadow-xl shadow-stone-900/15",
                                        "transition-all duration-300 hover:-translate-y-1 hover:ring-amber-400",
                                        "hover:shadow-2xl hover:shadow-amber-500/25",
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
        <div aria-hidden className={cn("w-full", SECTION_BORDER)}>
            <div className={HEADER_BG}>
                <div className={cn(WRAPPER, "flex items-center gap-5 md:gap-8", HEADER_TOP, HEADER_BOTTOM)}>
                    <div className="size-16 shrink-0 animate-pulse rounded-sm bg-teal-900/10 md:size-24" />
                    <div className="space-y-3">
                        <div className="h-3 w-40 animate-pulse rounded-xs bg-teal-900/10" />
                        <div className="h-8 w-64 animate-pulse rounded-sm bg-teal-900/10 md:h-12 md:w-96" />
                    </div>
                </div>
            </div>

            <div className={CARDS_BG}>
                <div className={cn(WRAPPER, OVERLAP, "z-10", CARDS_BOTTOM)}>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="overflow-hidden rounded-sm border border-stone-200 bg-white shadow-xl shadow-stone-900/10">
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