import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"
import { PlanForm } from "@/features/components/admin/billing/PlanForm"

export default function NewPlanPage() {
    return (
        <div className="flex max-w-3xl flex-col gap-6 pb-10">

            <DashboardPageHeader title="Nuevo plan" />

            <div className="rounded-sm border bg-white p-5">
                <PlanForm />
            </div>
            
        </div>
    )
}