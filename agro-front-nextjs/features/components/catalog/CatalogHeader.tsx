import { CountryFlag } from "@/features/components/global/country/CountryFlag"
import { COUNTRIES_SENTENCE, type CatalogCountry } from "@/features/constants/catalog/countries"

type Props = {
    country: CatalogCountry | null
}

export function CatalogHeader({ country }: Props) {
    return (
        <header className="flex flex-col gap-1.5 border-b border-teal-950/10 pb-3 sm:pb-5">

            <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-balance text-xl font-semibold tracking-tight text-teal-950 sm:gap-x-3 sm:text-3xl">
                {country ? (
                    <>
                        Maquinaria en {country.name}
                        <CountryFlag code={country.code} />
                    </>
                ) : (
                    "Maquinaria en venta y alquiler"
                )}
            </h1>

            {/* En el celular se oculta: el título y la ruta de arriba ya lo dicen */}
            <p className="hidden max-w-2xl text-pretty text-sm text-teal-900/65 sm:block">
                {country
                    ? `Publicaciones de vendedores de ${country.name}.`
                    : `Publicaciones de vendedores de ${COUNTRIES_SENTENCE}.`}
            </p>
        </header>
    )
}