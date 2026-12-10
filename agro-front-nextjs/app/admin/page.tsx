import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getAdminDashboard } from "@/features/actions/admin/users/admin-users.queries"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"

function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
    return (
        <div className="rounded-sm border bg-white p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{value.toLocaleString("es-UY")}</p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <h2 className="text-sm font-semibold">{title}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
        </section>
    )
}

async function DashboardContent() {
    const result = await getAdminDashboard()

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin")
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const { users, sellers, listings, subscriptions, inquiries } = result.data

    return (
        <div className="space-y-8">
            <Section title="Usuarios">
                <StatCard label="Total" value={users.total} hint={`${users.byRole.USER} usuarios · ${users.byRole.SELLER} vendedores · ${users.byRole.ADMIN} admin`} />
                <StatCard label="Nuevos (7 días)" value={users.new7} hint={`${users.new30} en 30 días`} />
                <StatCard label="Sin verificar" value={users.unverified} />
                <StatCard label="Bloqueados" value={users.blocked} />
            </Section>

            <Section title="Vendedores y suscripciones">
                <StatCard label="Vendedores activos" value={sellers.active} hint={`${sellers.deleted} dados de baja`} />
                <StatCard label="Suscripciones activas" value={subscriptions.byStatus.ACTIVE} />
                <StatCard label="Vencen en 7 días" value={subscriptions.expiringSoon} />
                <StatCard
                    label="Vencidas / impagas"
                    value={subscriptions.byStatus.EXPIRED + subscriptions.byStatus.PAST_DUE}
                    hint={`${subscriptions.byStatus.CANCELLED} canceladas`}
                />
            </Section>

            <Section title="Publicaciones">
                <StatCard label="Total" value={listings.total} />
                <StatCard label="Publicadas" value={listings.byStatus.PUBLISHED} hint={`${listings.featured} destacadas`} />
                <StatCard label="Pausadas / borrador" value={listings.byStatus.PAUSED + listings.byStatus.DRAFT} />
                <StatCard
                    label="Vendidas / alquiladas"
                    value={listings.byStatus.SOLD + listings.byStatus.RENTED}
                    hint={`${listings.byStatus.EXPIRED} vencidas`}
                />
            </Section>

            <Section title="Consultas">
                <StatCard label="Total" value={inquiries.total} />
                <StatCard label="Últimos 7 días" value={inquiries.last7} />
            </Section>
        </div>
    )
}

export default function AdminPage() {
    return (
        <div className="flex flex-col gap-6 pb-10">
            <DashboardPageHeader title="Panel de administración" />
            <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-muted" />}>
                <DashboardContent />
            </Suspense>
        </div>
    )
}