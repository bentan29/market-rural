import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getAdminPlans } from "@/features/actions/admin/billing/admin-billing.queries"
import { DashboardPageHeader } from "@/features/components/global/header/DashboardPageHeader"
import { formatPrice } from "@/features/helpers/format-price"
import { cn } from "@/lib/utils"

async function PlansContent() {
    const result = await getAdminPlans()

    if (!result.ok) {
        if (result.status === 401) redirect("/login?next=/admin/planes")
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    if (result.data.length === 0) {
        return (
            <div className="rounded-sm border border-dashed p-10 text-center">
                <p className="font-medium">Todavía no hay planes</p>
            </div>
        )
    }

    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Plan</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Publicaciones</TableHead>
                        <TableHead>Destacadas</TableHead>
                        <TableHead>Banner</TableHead>
                        <TableHead>Suscripciones</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {result.data.map((plan) => (
                        <TableRow key={plan.id}>
                            <TableCell className="font-medium">{plan.name}</TableCell>
                            <TableCell className="tabular-nums">{formatPrice(plan.price)}</TableCell>
                            <TableCell className="tabular-nums">{plan.maxListings}</TableCell>
                            <TableCell className="tabular-nums">{plan.maxFeatured}</TableCell>
                            <TableCell className="text-sm">{plan.allowsBanner ? "Sí" : "No"}</TableCell>
                            <TableCell className="tabular-nums">{plan.subscriptions}</TableCell>
                            <TableCell>
                                {plan.isActive ? (
                                    <span className="text-sm">Activo</span>
                                ) : (
                                    <Badge variant="outline" className="rounded-sm">Inactivo</Badge>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <Link
                                    href={`/admin/planes/${plan.id}`}
                                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-sm")}
                                >
                                    Editar
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

export default function AdminPlansPage() {
    return (
        <div className="flex flex-col gap-6 pb-10">
            <DashboardPageHeader title="Planes" />

            <div>
                <Link href="/admin/planes/nuevo" className={cn(buttonVariants({ variant: "secondary" }))}>
                    Nuevo plan
                </Link>
            </div>

            <Suspense fallback={<div className="h-48 animate-pulse rounded-sm bg-muted" />}>
                <PlansContent />
            </Suspense>
        </div>
    )
}