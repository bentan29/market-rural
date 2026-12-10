import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { cn } from "@/lib/utils"
import { AdminSubscriptionRow, AdminSubscriptionStatus, SUBSCRIPTION_STATUS_LABEL } from "@/lib/interfaces/admin/admin-billing.interface"

export const SUBSCRIPTION_BADGE: Record<AdminSubscriptionStatus, string> = {
    ACTIVE: "border-0 bg-emerald-600 text-white",
    EXPIRED: "border-0 bg-red-600 text-white",
    PAST_DUE: "border-0 bg-amber-500 text-white",
    CANCELLED: "border bg-transparent text-foreground",
}

export const formatDate = (date: string | null) =>
    date ? new Date(date).toLocaleDateString("es-UY") : "Sin vencimiento"

export function AdminSubscriptionsTable({ subscriptions }: { subscriptions: AdminSubscriptionRow[] }) {
    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Vendedor</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Vence</TableHead>
                        <TableHead className="text-right" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {subscriptions.map((sub) => {
                        const expired = sub.expiresAt !== null && new Date(sub.expiresAt) <= new Date()
                        return (
                            <TableRow key={sub.id}>
                                <TableCell>
                                    <Link
                                        href={`/admin/usuarios/${sub.seller.userId}`}
                                        className="font-medium underline-offset-4 hover:underline"
                                    >
                                        {sub.seller.displayName}
                                    </Link>
                                    <p className="text-xs text-muted-foreground">{sub.seller.email}</p>
                                </TableCell>

                                <TableCell className="text-sm">{sub.plan.name}</TableCell>

                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        <Badge className={cn("rounded-sm font-semibold", SUBSCRIPTION_BADGE[sub.status])}>
                                            {SUBSCRIPTION_STATUS_LABEL[sub.status]}
                                        </Badge>
                                        {sub.isComplimentary && (
                                            <Badge variant="outline" className="rounded-sm">Cortesía</Badge>
                                        )}
                                    </div>
                                </TableCell>

                                <TableCell className={cn("whitespace-nowrap text-sm tabular-nums", expired && "text-destructive")}>
                                    {formatDate(sub.expiresAt)}
                                </TableCell>

                                <TableCell className="text-right">
                                    <Link
                                        href={`/admin/suscripciones/${sub.id}`}
                                        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-sm")}
                                    >
                                        Ver
                                    </Link>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}