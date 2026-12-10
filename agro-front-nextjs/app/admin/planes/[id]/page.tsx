import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { getAdminPlans } from "@/features/actions/admin/billing/admin-billing.queries"
import { DeletePlanButton } from "@/features/components/admin/billing/DeletePlanButton"
import { PlanForm } from "@/features/components/admin/billing/PlanForm"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"

async function EditPlan({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const result = await getAdminPlans()

    if (!result.ok) {
        if (result.status === 401) redirect(`/login?next=/admin/planes/${id}`)
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const plan = result.data.find((p) => p.id === id)
    if (!plan) notFound()

    return (
        <div className="space-y-6">
            <div className="rounded-sm border bg-white p-5">
                <PlanForm key={plan.id} plan={plan} />
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-sm border bg-white p-5">
                <DeletePlanButton id={plan.id} name={plan.name} subscriptions={plan.subscriptions} />
                <p className="text-sm text-muted-foreground">
                    {plan.subscriptions > 0
                        ? `Tiene ${plan.subscriptions} suscripciones: para retirarlo, desmarcá «Plan activo».`
                        : "No tiene suscripciones: se puede borrar."}
                </p>
            </div>
        </div>
    )
}

export default function AdminPlanPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="flex max-w-3xl flex-col gap-6 pb-10">
            <DashboardPageHeader title="Editar plan" />
            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <EditPlan params={params} />
            </Suspense>
        </div>
    )
}