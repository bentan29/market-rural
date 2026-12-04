import { CountryFlag } from "@/features/components/global/country/CountryFlag"
import { COUNTRIES_SENTENCE, type CatalogCountry } from "@/features/constants/catalog/countries"

type Props = {
    country: CatalogCountry | null
}

export function CatalogHeader({ country }: Props) {
    return (
        <header className="relative isolate overflow-hidden rounded-sm bg-teal-950 px-6 py-4 text-white md:px-8 md:py-6">

            {/* Brillo suave en la esquina, como el banner de inicio */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_140%_at_100%_0%,rgba(163,230,53,0.16),transparent_60%)]"
            />

            {/* Barra lima lateral */}
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-lime-400" />

            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70">
                <span aria-hidden className="h-px w-8 bg-lime-400" />
                Catálogo
                {country && (
                    <>
                        <span aria-hidden className="text-white/30">/</span>
                        <span className="inline-flex items-center gap-2">
                            <CountryFlag code={country.code} />
                            {country.name}
                        </span>
                    </>
                )}
            </p>

            <h1 className="mt-3 max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Maquinaria{" "}
                <span className="text-lime-400">
                    {country ? `en ${country.name}` : "en venta y alquiler"}
                </span>
            </h1>

            <p className="mt-3 max-w-2xl text-pretty text-sm text-white/75 sm:text-base">
                {country
                    ? `Tractores, cosechadoras, excavadoras, camiones y más, publicados por vendedores de ${country.name}.`
                    : `Tractores, cosechadoras, excavadoras, camiones y más, publicados por vendedores de ${COUNTRIES_SENTENCE}.`}
            </p>
        </header>
    )
}