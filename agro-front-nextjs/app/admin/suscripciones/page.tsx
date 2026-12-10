import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createSearchParamsCache } from "nuqs/server"
import { getAdminSubscriptions } from "@/features/actions/admin/billing/admin-billing.queries"
import { AdminSubscriptionsFilters } from "@/features/components/admin/billing/AdminSubscriptionsFilters"
import { AdminSubscriptionsTable } from "@/features/components/admin/billing/AdminSubscriptionsTable"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"
import { PaginationApp } from "@/features/components/global/pagination/Pagination-App"
import { adminSubscriptionsNuqs } from "@/features/Nuqs/admin/admin-subscriptions-nuqs"

const cache = createSearchParamsCache(adminSubscriptionsNuqs)

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function SubscriptionsContent({ searchParams }: Props) {
    const filters = await cache.parse(searchParams)
    const result = await getAdminSubscriptions(filters)

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/suscripciones")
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
                <p className="font-medium">No hay suscripciones con esos filtros</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                {total} {total === 1 ? "suscripción" : "suscripciones"}
            </p>
            <AdminSubscriptionsTable subscriptions={items} />
            <PaginationApp totalPages={totalPages} />
        </div>
    )
}

export default function AdminSubscriptionsPage({ searchParams }: Props) {
    return (
        <div className="flex flex-col gap-6 pb-10">
            <DashboardPageHeader title="Suscripciones" />

            <Suspense fallback={<div className="h-32 animate-pulse rounded-sm bg-muted" />}>
                <AdminSubscriptionsFilters />
            </Suspense>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-muted" />}>
                <SubscriptionsContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}