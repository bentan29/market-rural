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

const HEADER_BG = "bg-stone-50"
const CARDS_BG = "bg-stone-50"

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


//- Borde lima de la marca, arriba y abajo de la sección (continúa el acento del hero). Más grueso: border-y-6
const SECTION_BORDER = "border-y-4 border-lime-400"

const seeAll =
    "inline-flex h-11 items-center gap-2 rounded-sm bg-brand px-5 text-sm font-semibold text-brand-foreground outline-none transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-lime-400/60"

//- Fondo del encabezado: dos brillos blancos suaves y la trama de puntos (todo neutro, sin color)
//- Fondo "aurora": dos resplandores suaves y lejanos entre sí, una grilla que se desvanece y un fundido al borde
function HeaderBackground() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-32 -top-40 size-120 rounded-full bg-lime-300/30 blur-3xl" />
            <div className="absolute -right-32 -top-24 size-110 rounded-full bg-amber-300/30 blur-3xl" />
            <div
                className="
                    absolute inset-0
                    bg-[linear-gradient(to_right,rgba(28,25,23,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(28,25,23,0.06)_1px,transparent_1px)]
                    bg-size-[44px_44px]
                    mask-[radial-gradient(ellipse_at_top,black_25%,transparent_75%)]
                "
            />
            {/* Fundido abajo: evita que se note dónde termina el encabezado */}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-stone-50 to-transparent" />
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
                        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

                            <div className="space-y-4">
                                {/* Kicker: pastilla dorada con la corona + texto */}
                                {/* Kicker: pastilla de vidrio con la corona dorada */}
                                <div className="inline-flex items-center gap-3 rounded-full border border-amber-300/60 bg-white/70 py-1 pl-1 pr-4 shadow-sm backdrop-blur-sm">
                                    <span
                                        aria-hidden
                                        className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-yellow-200 via-amber-300 to-amber-400 text-stone-950 shadow-md shadow-amber-400/40"
                                    >
                                        <HugeiconsIcon icon={CrownIcon} size={18} strokeWidth={1.9} />
                                    </span>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-stone-600 md:text-xs">
                                        Destacadas de hoy
                                    </p>
                                </div>

                                <h2
                                    id="featured-title"
                                    className="text-balance text-3xl font-extrabold leading-none tracking-tight text-stone-900 md:text-4xl lg:text-5xl"
                                >
                                    Maquinas <span className="text-lime-700">Destacadas</span>
                                </h2>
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
                <div className={cn(WRAPPER, "space-y-4", HEADER_TOP, HEADER_BOTTOM)}>
                    <div className="flex items-center gap-3">
                        <div className="size-9 animate-pulse rounded-sm bg-stone-900/10" />
                        <div className="h-3 w-40 animate-pulse rounded-xs bg-stone-900/10" />
                    </div>
                    <div className="h-9 w-72 animate-pulse rounded-sm bg-stone-900/10 md:h-12 md:w-96" />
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