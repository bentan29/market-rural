import Image from "next/image"
import Link from "next/link"
import { createSerializer } from "nuqs/server"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { CountryFlag } from "@/features/components/global/country/CountryFlag"
import { CATALOG_COUNTRIES, COUNTRIES_SENTENCE } from "@/features/constants/catalog/countries"
import type { MachineType } from "@/features/constants/products/type-machine.constant"
import { catalogParsers } from "@/features/Nuqs/catalog/catalog-search-params"
import { cn } from "@/lib/utils"
import { HeroSearch } from "./HeroSearch"
import { AuthBackground } from "../../auth/AuthBackground"

//- Poné acá el archivo de imagen que estés usando en el banner
const HERO_IMAGE = "/images/banner/banner2.png"

//- Arma URLs con los mismos parsers que lee el catálogo (nuqs): el formato nunca se desincroniza
const serialize = createSerializer(catalogParsers)

const ACTIONS = [
    { href: "/maquinarias", eyebrow: "Quiero comprar", title: "Catálogo de Maquinas", short: "Catálogo", primary: true },
    { href: "/vender", eyebrow: "Quiero vender", title: "Vender mi maquinaria", short: "Vender", primary: false },
] as const

//- Atajos al catálogo ya filtrado. `satisfies` comprueba que cada value exista en MACHINE_GROUPS: si no, no compila
const POPULAR = [
    { value: "tractor", label: "Tractores" },
    { value: "combine_harvester", label: "Cosechadoras" },
    { value: "sprayer", label: "Pulverizadoras" },
    { value: "planter", label: "Sembradoras" },
    { value: "excavator", label: "Excavadoras" },
    { value: "loader", label: "Palas cargadoras" },
] as const satisfies readonly { value: MachineType; label: string }[]

//- Marcas de esquina del panel (decorativas)
const CORNERS = [
    "-top-px -left-px border-t-2 border-l-2",
    "-top-px -right-px border-t-2 border-r-2",
    "-bottom-px -left-px border-b-2 border-l-2",
    "-right-px -bottom-px border-r-2 border-b-2",
] as const

//- La foto se funde con el fondo por la izquierda, arriba y abajo. Subí el primer porcentaje para que se vea menos detrás del título
const IMAGE_MASK =
    "linear-gradient(to right, transparent 30%, black 85%), linear-gradient(to bottom, transparent 0%, black 25%, black 70%, transparent 100%)"

const monoLabel = "font-mono text-[10px] uppercase tracking-[0.25em] text-white/45"

export const BannerHomeApp = () => {
    return (
        //- Alto mínimo (no fijo): en el celular el contenido es más largo y la sección tiene que poder crecer
        //- --header-height viene del layout de (site)
        //- SIN overflow-hidden: si no, corta la lista desplegable del buscador. El recorte de los fondos va en su propia capa.
        //- z-20: el banner (y el desplegable) quedan por encima de la sección que viene debajo
        <section className="relative isolate z-20 flex min-h-[min(760px,calc(100svh-var(--header-height)))] w-full bg-teal-950">

            {/* Capa de fondos: aquí sí se recorta lo que se sale del banner */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">

                <AuthBackground />

                {/* 2. Imagen: decorativa, por eso no lleva texto alternativo */}
                <Image
                    src={HERO_IMAGE}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="pointer-events-none z-10 object-cover object-[65%_center] opacity-40 md:opacity-80"
                    style={{
                        maskImage: IMAGE_MASK,
                        maskComposite: "intersect",
                        WebkitMaskImage: IMAGE_MASK,
                        WebkitMaskComposite: "source-in",
                    }}
                />

                {/* 3. Velo: más fuerte a la izquierda, para que el título se lea aunque la imagen tenga detalles */}
                <div className="pointer-events-none absolute inset-0 z-20 bg-linear-to-b from-teal-950/70 via-teal-950/45 to-teal-950/80 lg:bg-linear-to-r lg:from-teal-950/90 lg:via-teal-950/50 lg:to-teal-950/10" />

                {/* 4. Fundido inferior hacia el fondo de la página */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-linear-to-t from-black/50 to-transparent" />
            </div>

            {/* 5. Contenido: texto y búsqueda a la izquierda, acciones a la derecha (debajo en pantallas chicas) */}
            <div className="relative z-30 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-12 text-white md:px-16 md:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">

                <div className="flex flex-col gap-6">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.3em] text-white/85">
                        <span aria-hidden className="h-px w-10 bg-lime-400" />
                        Corbench
                        <span aria-hidden className="text-white/30">/</span>
                        Marketplace de maquinaria
                    </p>

                    <h1 className="max-w-2xl text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl xl:text-6xl">
                        Comprá, vendé y alquilá maquinaria,{" "}
                        <span className="text-lime-400">en un solo lugar.</span>
                    </h1>

                    <p className="max-w-xl text-base text-white/80 md:text-xl">
                        Tractores, cosechadoras, excavadoras y más, publicados por vendedores de {COUNTRIES_SENTENCE}.
                    </p>

                    {/* Buscador */}
                    <HeroSearch />

                    <ul className="flex flex-wrap gap-2">
                        {POPULAR.map(({ value, label }) => (
                            <li key={value}>
                                <Link
                                    href={serialize("/maquinarias", { type: [value] })}
                                    className="inline-flex h-8 items-center rounded-sm border border-white/25 bg-white/10 px-3 text-xs font-medium text-white/90 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-lime-400"
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {/* Países: enlaces al catálogo de cada uno */}
                    <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-5">
                        <p className={monoLabel}>Mercados</p>

                        <ul className="flex flex-wrap gap-x-5 gap-y-2">
                            {CATALOG_COUNTRIES.map((country) => (
                                <li key={country.code}>
                                    <Link
                                        href={`/maquinarias/${country.slug}`}
                                        className="inline-flex items-center gap-2 text-sm text-white/85 outline-none hover:text-white focus-visible:text-lime-300"
                                    >
                                        <CountryFlag code={country.code} />
                                        {country.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Acciones: tarjeta opaca (no deja pasar los detalles de la imagen) */}
                <nav aria-label="Acciones principales" className="w-full max-w-xl lg:max-w-none">
                    <div className="relative">
                        {CORNERS.map((position) => (
                            <span
                                key={position}
                                aria-hidden
                                className={cn("pointer-events-none absolute z-10 size-3 border-lime-400", position)}
                            />
                        ))}

                        <div className="border border-white/15 bg-teal-950/80 shadow-2xl shadow-black/50">
                            {/* Solo en pantallas grandes */}
                            <p className={cn(monoLabel, "hidden items-center gap-3 border-b border-white/10 px-5 py-3 lg:flex")}>
                                <span aria-hidden className="h-px w-6 bg-lime-400" />
                                Empezá acá
                            </p>

                            {/* Celular: dos botones lado a lado. Pantallas grandes: apilados */}
                            <ul className="grid grid-cols-2 gap-2 p-2 lg:grid-cols-1 lg:gap-3 lg:p-4">
                                {ACTIONS.map(({ href, eyebrow, title, short, primary }) => (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            className={cn(
                                                "group flex h-14 items-center justify-center gap-3 rounded-sm px-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-teal-950 sm:justify-between lg:h-20 lg:gap-4 lg:px-5",
                                                primary
                                                    ? "bg-brand text-brand-foreground hover:bg-brand-hover"
                                                    : "border border-white/25 text-white hover:bg-white/10",
                                            )}
                                        >
                                            <span className="space-y-0.5">
                                                <span
                                                    className={cn(
                                                        "hidden text-[10px] font-semibold uppercase tracking-[0.2em] lg:block",
                                                        primary ? "text-brand-foreground/70" : "text-lime-400",
                                                    )}
                                                >
                                                    {eyebrow}
                                                </span>
                                                <span className="block text-base font-bold leading-tight lg:text-xl">
                                                    <span className="lg:hidden">{short}</span>
                                                    <span className="hidden lg:inline">{title}</span>
                                                </span>
                                            </span>

                                            <HugeiconsIcon
                                                icon={ArrowUpRight01Icon}
                                                size={22}
                                                strokeWidth={1.8}
                                                className="hidden shrink-0 sm:block lg:size-6"
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </nav>
            </div>
        </section>
    )
}