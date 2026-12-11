import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime } from "@/features/helpers/format-date-time"
import type { AdminInquiryRow } from "@/lib/interfaces/admin/admin-inquiry.interface"
import { cn } from "@/lib/utils"

//- Estado del aviso al vendedor: error > enviado > pendiente
export function DeliveryBadge({ inquiry }: { inquiry: Pick<AdminInquiryRow, "notifyError" | "emailSentAt" | "whatsappSentAt"> }) {
    if (inquiry.notifyError) {
        return <Badge className="rounded-sm border-0 bg-red-100 font-semibold text-red-800 hover:bg-red-100">Error de envío</Badge>
    }
    if (inquiry.emailSentAt || inquiry.whatsappSentAt) {
        return (
            <Badge className="rounded-sm border-0 bg-emerald-100 font-semibold text-emerald-800 hover:bg-emerald-100">
                {inquiry.whatsappSentAt ? "Email + WhatsApp" : "Email enviado"}
            </Badge>
        )
    }
    return <Badge className="rounded-sm border-0 bg-stone-200 font-semibold text-stone-700 hover:bg-stone-200">Pendiente</Badge>
}

export function AdminInquiriesTable({ items }: { items: AdminInquiryRow[] }) {
    if (items.length === 0) {
        return <p className="rounded-sm border bg-white p-6 text-center text-sm text-muted-foreground">No hay consultas con esos filtros.</p>
    }

    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>De</TableHead>
                        <TableHead>Mensaje</TableHead>
                        <TableHead>Publicación</TableHead>
                        <TableHead>Vendedor</TableHead>
                        <TableHead>Aviso</TableHead>
                        <TableHead />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items.map((inquiry) => (
                        <TableRow key={inquiry.id} className={cn(!inquiry.readAt && "font-medium")}>
                            <TableCell className="whitespace-nowrap text-sm">{formatDateTime(inquiry.createdAt)}</TableCell>
                            <TableCell className="text-sm">
                                <div>{inquiry.name}</div>
                                <div className="text-xs text-muted-foreground">{inquiry.email}</div>
                            </TableCell>
                            <TableCell className="max-w-72 text-sm">
                                <p className="line-clamp-2 whitespace-normal">{inquiry.message}</p>
                            </TableCell>
                            <TableCell className="max-w-56 text-sm">
                                <Link
                                    href={`/admin/publicaciones/${inquiry.listing.id}`}
                                    className="line-clamp-2 whitespace-normal underline-offset-4 hover:underline"
                                >
                                    {inquiry.listing.title}
                                </Link>
                            </TableCell>
                            <TableCell className="text-sm">{inquiry.seller.displayName}</TableCell>
                            <TableCell><DeliveryBadge inquiry={inquiry} /></TableCell>
                            <TableCell className="text-right">
                                <Link href={`/admin/consultas/${inquiry.id}`} className="text-sm underline-offset-4 hover:underline">
                                    Ver
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}