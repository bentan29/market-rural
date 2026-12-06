import type { Metadata } from "next"
import { CatalogShell } from "@/features/components/catalog/CatalogShell"
import { createMetadata } from "@/features/constants/site/seo"

//- La canónica es siempre /maquinarias: todas las combinaciones de filtros apuntan acá y no compiten entre sí en Google
export const metadata: Metadata = createMetadata({
    title: "Maquinaria en venta y alquiler",
    description:
        "Tractores, excavadoras, camiones, cosechadoras y más, publicados por productores y empresas de Uruguay, Argentina, Brasil y Paraguay.",
    path: "/maquinarias",
})

export default function MaquinariasPage({ searchParams }: {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
    return (
        <CatalogShell
            country={null}
            searchParams={searchParams}
        />
    )
}