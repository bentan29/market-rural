import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RevokeSessionButton } from "@/features/components/admin/sessions/RevokeSessionButton"
import { formatDateTime } from "@/features/helpers/format-date-time"
import { parseUserAgent } from "@/features/helpers/parse-user-agent"
import type { AdminSessionRow } from "@/lib/interfaces/admin/admin-session.interface"

export function AdminSessionsTable({ items }: { items: AdminSessionRow[] }) {
    if (items.length === 0) {
        return <p className="rounded-sm border bg-white p-6 text-center text-sm text-muted-foreground">No hay sesiones activas con esos filtros.</p>
    }

    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Usuario</TableHead>
                        <TableHead>Dispositivo</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead>Inicio</TableHead>
                        <TableHead>Última actividad</TableHead>
                        <TableHead>Vence</TableHead>
                        <TableHead />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items.map((session) => (
                        <TableRow key={session.id}>
                            <TableCell className="text-sm">
                                <Link href={`/admin/usuarios/${session.user.id}`} className="underline-offset-4 hover:underline">
                                    {session.user.fullName ?? session.user.email}
                                </Link>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    {session.user.fullName && <span>{session.user.email}</span>}
                                    {session.isOwn && (
                                        <Badge className="rounded-sm border-0 bg-teal-100 font-semibold text-teal-800 hover:bg-teal-100">
                                            Tu cuenta
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="text-sm">{parseUserAgent(session.userAgent)}</TableCell>
                            <TableCell className="text-sm">{session.ipAddress ?? "—"}</TableCell>
                            <TableCell className="whitespace-nowrap text-sm">{formatDateTime(session.createdAt)}</TableCell>
                            <TableCell className="whitespace-nowrap text-sm">{formatDateTime(session.lastActivityAt)}</TableCell>
                            <TableCell className="whitespace-nowrap text-sm">{formatDateTime(session.expiresAt)}</TableCell>
                            <TableCell className="text-right">
                                <RevokeSessionButton id={session.id} isOwn={session.isOwn} />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}