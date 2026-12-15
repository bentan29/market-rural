import { Suspense } from "react"
import type { CatalogCountry } from "@/features/constants/catalog/countries"
import { CatalogHeader } from "./CatalogHeader"
import { CatalogResults } from "./CatalogResults"
import { CatalogResultsSkeleton } from "../listings/CatalogResultsSkeleton"


type Props = {
    country: CatalogCountry | null
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

export function CatalogShell({ country, searchParams }: Props) {
    return (
        <div className="flex flex-col gap-6 mb-10">
            
            <CatalogHeader country={country} />

            <Suspense fallback={<CatalogResultsSkeleton />}>
                <CatalogResults
                    scope={{ country: country?.code ?? null }}
                    basePath={country ? `/maquinarias/${country.slug}` : "/maquinarias"}
                    countLabel={country ? ` en ${country.name}` : ""}
                    searchParams={searchParams}
                />
            </Suspense>
        </div>
    )
}