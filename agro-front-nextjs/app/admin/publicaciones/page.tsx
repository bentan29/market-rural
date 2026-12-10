import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createSearchParamsCache } from "nuqs/server"
import { getAdminListings } from "@/features/actions/admin/listings/admin-listings.queries"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"
import { PaginationApp } from "@/features/components/global/pagination/Pagination-App"
import { adminListingsNuqs } from "@/features/Nuqs/admin/admin-listings-nuqs"
import { AdminListingsTable } from "@/features/components/admin/listing/AdminListingsTable"
import { AdminListingsFilters } from "@/features/components/admin/listing/AdminListingsFilters"

const cache = createSearchParamsCache(adminListingsNuqs)

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function ListingsContent({ searchParams }: Props) {
    const filters = await cache.parse(searchParams)
    const result = await getAdminListings(filters)

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/publicaciones")
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const { items, total, totalPages } = result.data

    if (total === 0) {
        return (
            <div className="rounded-sm border border-dashed p-10 text-center">
                <p className="font-medium">No hay publicaciones con esos filtros</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                {total} {total === 1 ? "publicación" : "publicaciones"}
            </p>
            <AdminListingsTable listings={items} />
            <PaginationApp totalPages={totalPages} />
        </div>
    )
}

export default function AdminListingsPage({ searchParams }: Props) {
    return (
        <div className="flex flex-col gap-6 pb-10">
            <DashboardPageHeader title="Publicaciones" />

            <Suspense fallback={<div className="h-32 animate-pulse rounded-sm bg-muted" />}>
                <AdminListingsFilters />
            </Suspense>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-muted" />}>
                <ListingsContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}