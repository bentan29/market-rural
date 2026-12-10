import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getAdminPlans, getAdminSubscription } from "@/features/actions/admin/billing/admin-billing.queries"
import { SUBSCRIPTION_BADGE, formatDate } from "@/features/components/admin/billing/AdminSubscriptionsTable"
import { SubscriptionEditForm } from "@/features/components/admin/billing/SubscriptionEditForm"
import { SubscriptionStatusActions } from "@/features/components/admin/billing/SubscriptionStatusActions"
import { formatPrice } from "@/features/helpers/format-price"
import { cn } from "@/lib/utils"
import { SUBSCRIPTION_STATUS_LABEL } from "@/lib/interfaces/admin/admin-billing.interface"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3 rounded-sm border bg-white p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
            {children}
        </section>
    )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 border-t border-dashed py-2 text-sm first:border-t-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
        </div>
    )
}

async function SubscriptionDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const [subResult, plansResult] = await Promise.all([getAdminSubscription(id), getAdminPlans()])

    if (!subResult.ok) {
        if (subResult.status === 401) redirect(`/login?next=/admin/suscripciones/${id}`)
        if (subResult.status === 404 || subResult.status === 400) notFound()
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {subResult.message}
            </p>
        )
    }

    const sub = subResult.data
    const plans = plansResult.ok ? plansResult.data : []

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold">{sub.seller.displayName}</h1>
                    <p className="text-sm text-muted-foreground">{sub.seller.email}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Badge className={cn("rounded-sm font-semibold", SUBSCRIPTION_BADGE[sub.status])}>
                            {SUBSCRIPTION_STATUS_LABEL[sub.status]}
                        </Badge>
                        {sub.isComplimentary && <Badge variant="outline" className="rounded-sm">Cortesía</Badge>}
                        {sub.status === "ACTIVE" && !sub.inForce && (
                            <Badge variant="destructive" className="rounded-sm">Vencida (se actualiza sola)</Badge>
                        )}
                    </div>
                </div>

                <div className="flex gap-2">
                    <Link
                        href={`/admin/usuarios/${sub.seller.userId}`}
                        className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}
                    >
                        Ver usuario
                    </Link>
                    <Link href="/admin/suscripciones" className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}>
                        Volver
                    </Link>
                </div>
            </div>

            {sub.status === "CANCELLED" ? (
                <p className="rounded-sm border bg-white p-4 text-sm text-muted-foreground">
                    Está cancelada. Para cambiar el plan o la fecha, reactivala primero.
                </p>
            ) : (
                <Block title="Plan y vencimiento">
                    <SubscriptionEditForm
                        key={`${sub.plan.id}-${sub.expiresAt}-${sub.isComplimentary}`}
                        id={sub.id}
                        planId={sub.plan.id}
                        expiresAt={sub.expiresAt}
                        isComplimentary={sub.isComplimentary}
                        plans={plans}
                    />
                </Block>
            )}

            <Block title={sub.status === "CANCELLED" ? "Reactivar" : "Cancelar"}>
                <SubscriptionStatusActions
                    key={sub.status}
                    id={sub.id}
                    status={sub.status}
                    expiresAt={sub.expiresAt}
                />
            </Block>

            <div className="grid gap-6 lg:grid-cols-2">
                <Block title="Plan actual">
                    <dl>
                        <Row label="Nombre" value={sub.plan.name} />
                        <Row label="Precio" value={formatPrice(sub.plan.price)} />
                        <Row label="Publicaciones" value={`${sub.usage.listings.used} de ${sub.usage.listings.max}`} />
                        <Row label="Destacadas" value={`${sub.usage.featured.used} de ${sub.usage.featured.max}`} />
                    </dl>
                </Block>

                <Block title="Fechas">
                    <dl>
                        <Row label="Inicio" value={formatDate(sub.startedAt)} />
                        <Row label="Vence" value={formatDate(sub.expiresAt)} />
                        <Row label="Cancelada" value={sub.cancelledAt ? formatDate(sub.cancelledAt) : "—"} />
                        <Row label="Publicaciones" value={
                            <Link href={`/admin/publicaciones?seller=${sub.seller.id}`} className="underline-offset-4 hover:underline">
                                Ver todas
                            </Link>
                        } />
                    </dl>
                </Block>
            </div>
        </div>
    )
}

export default function AdminSubscriptionPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="pb-10">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <SubscriptionDetail params={params} />
            </Suspense>
        </div>
    )
}