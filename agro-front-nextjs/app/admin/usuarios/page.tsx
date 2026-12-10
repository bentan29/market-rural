import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createSearchParamsCache } from "nuqs/server"
import { getAdminUsers } from "@/features/actions/admin/users/admin-users.queries"
import { AdminUsersFilters } from "@/features/components/admin/users/AdminUsersFilters"
import { AdminUsersTable } from "@/features/components/admin/users/AdminUsersTable"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"
import { PaginationApp } from "@/features/components/global/pagination/Pagination-App"
import { adminUsersNuqs } from "@/features/Nuqs/admin/admin-users-nuqs"

const cache = createSearchParamsCache(adminUsersNuqs)

interface Props {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function UsersContent({ searchParams }: Props) {
    const filters = await cache.parse(searchParams)
    const result = await getAdminUsers(filters)

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/usuarios")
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
                <p className="font-medium">No hay usuarios con esos filtros</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                {total} {total === 1 ? "usuario" : "usuarios"}
            </p>
            <AdminUsersTable users={items} />
            <PaginationApp totalPages={totalPages} />
        </div>
    )
}

export default function AdminUsersPage({ searchParams }: Props) {
    return (
        <div className="flex flex-col gap-6 pb-10">
            <DashboardPageHeader title="Usuarios" />

            <Suspense fallback={<div className="h-32 animate-pulse rounded-sm bg-muted" />}>
                <AdminUsersFilters />
            </Suspense>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-muted" />}>
                <UsersContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}