import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { CatalogShell } from "@/features/components/catalog/CatalogShell"
import { CATALOG_COUNTRIES, COUNTRY_BY_SLUG } from "@/features/constants/catalog/countries"
import { createMetadata } from "@/features/constants/site/seo"

type Props = {
    params: Promise<{ pais: string }>
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

export function generateStaticParams() {
    return CATALOG_COUNTRIES.map((country) => ({ pais: country.slug }))
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
    const { pais } = await params
    const country = COUNTRY_BY_SLUG[pais]

    //- País que no existe: la página responde 404, y además no se indexa
    if (!country) return createMetadata({ title: "Catálogo", path: "/maquinarias", noindex: true })

    return createMetadata({
        title: `Maquinaria en venta y alquiler en ${country.name}`,
        description: `Tractores, excavadoras, camiones, cosechadoras y más equipos en venta y alquiler en ${country.name}.`,
        path: `/maquinarias/${country.slug}`,
    })
}

async function CountryCatalog({ params, searchParams }: Props) {
    const country = COUNTRY_BY_SLUG[(await params).pais]
    if (!country) notFound()

    return <CatalogShell country={country} searchParams={searchParams} />
}

export default function MaquinariasPaisPage(props: Props) {
    return (
        <Suspense fallback={<div className="h-40 animate-pulse rounded-sm bg-muted" />}>
            <CountryCatalog {...props} />
        </Suspense>
    )
}