import { CountryFlag } from "@/features/components/global/country/CountryFlag"
import { COUNTRIES_SENTENCE, type CatalogCountry } from "@/features/constants/catalog/countries"

type Props = {
    country: CatalogCountry | null
}

export function CatalogHeader({ country }: Props) {
    return (
        <header className="flex flex-col gap-1.5 border-b border-teal-950/10 pb-5">

            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-balance text-2xl font-semibold tracking-tight text-teal-950 sm:text-3xl">
                {country ? (
                    <>
                        Maquinaria en {country.name}
                        <CountryFlag code={country.code} />
                    </>
                ) : (
                    "Maquinaria en venta y alquiler"
                )}
            </h1>

            <p className="max-w-2xl text-pretty text-sm text-teal-900/65">
                {country
                    ? `Publicaciones de vendedores de ${country.name}.`
                    : `Publicaciones de vendedores de ${COUNTRIES_SENTENCE}.`}
            </p>
        </header>
    )
}