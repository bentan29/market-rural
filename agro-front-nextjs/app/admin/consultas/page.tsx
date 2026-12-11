import { redirect } from "next/navigation"
import { Suspense } from "react"
import { listAdminInquiries } from "@/features/actions/admin/inquiries/admin-inquiries.queries"
import { AdminInquiriesFilters } from "@/features/components/admin/inquiries/AdminInquiriesFilters"
import { AdminInquiriesTable } from "@/features/components/admin/inquiries/AdminInquiriesTable"
import { adminInquiriesCache } from "@/features/Nuqs/admin/admin-inquiries-nuqs"
import { AdminPager } from "@/features/components/admin/pagination/AdminPager"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

async function InquiriesContent({ searchParams }: { searchParams: SearchParams }) {
    const params = await adminInquiriesCache.parse(searchParams)
    const result = await listAdminInquiries(params)

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/consultas")
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const { items, total, limit } = result.data

    return (
        <div className="space-y-3">
            <AdminInquiriesTable items={items} />
            <AdminPager total={total} limit={limit} />
        </div>
    )
}

export default function AdminInquiriesPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="space-y-6 pb-10">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Consultas</h1>
                <p className="text-sm text-muted-foreground">Mensajes que los compradores envían a los vendedores.</p>
            </div>

            <Suspense fallback={null}>
                <AdminInquiriesFilters />
            </Suspense>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <InquiriesContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}