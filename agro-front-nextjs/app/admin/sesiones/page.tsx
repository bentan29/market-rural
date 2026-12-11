import { redirect } from "next/navigation"
import { Suspense } from "react"
import { listAdminSessions } from "@/features/actions/admin/sessions/admin-sessions.queries"
import { AdminSessionsFilters } from "@/features/components/admin/sessions/AdminSessionsFilters"
import { AdminSessionsTable } from "@/features/components/admin/sessions/AdminSessionsTable"
import { adminSessionsCache } from "@/features/Nuqs/admin/admin-sessions-nuqs"
import { AdminPager } from "@/features/components/admin/pagination/AdminPager"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

async function SessionsContent({ searchParams }: { searchParams: SearchParams }) {
    const params = await adminSessionsCache.parse(searchParams)
    const result = await listAdminSessions(params)

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/sesiones")
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const { items, total, limit } = result.data

    return (
        <div className="space-y-3">
            <AdminSessionsTable items={items} />
            <AdminPager total={total} limit={limit} />
        </div>
    )
}

export default function AdminSessionsPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="space-y-6 pb-10">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Sesiones activas</h1>
                <p className="text-sm text-muted-foreground">Dispositivos con la sesión abierta. Cerrar una obliga a volver a ingresar.</p>
            </div>

            <Suspense fallback={null}>
                <AdminSessionsFilters />
            </Suspense>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <SessionsContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}