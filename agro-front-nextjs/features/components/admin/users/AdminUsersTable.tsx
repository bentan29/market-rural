import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { AdminRole, AdminUserRow } from "@/lib/interfaces/admin/admin.interface"

export const ROLE_BADGE: Record<AdminRole, { label: string; className: string }> = {
    USER: { label: "Usuario", className: "border bg-transparent text-foreground" },
    SELLER: { label: "Vendedor", className: "border-0 bg-orange-600 text-white" },
    ADMIN: { label: "Admin", className: "border-0 bg-stone-900 text-white" },
}

export function AdminUsersTable({ users }: { users: AdminUserRow[] }) {
    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Usuario</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Vendedor</TableHead>
                        <TableHead>Alta</TableHead>
                        <TableHead className="text-right" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {users.map((user) => {
                        const role = ROLE_BADGE[user.role]
                        return (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <p className="font-medium">{user.fullName ?? "Sin nombre"}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {user.email}
                                        {user.hasGoogle && " · Google"}
                                    </p>
                                </TableCell>

                                <TableCell>
                                    <Badge className={cn("rounded-sm font-semibold", role.className)}>{role.label}</Badge>
                                </TableCell>

                                <TableCell>
                                    {user.isActive ? (
                                        <span className="text-sm">Activo</span>
                                    ) : (
                                        <Badge variant="destructive" className="rounded-sm">Bloqueado</Badge>
                                    )}
                                </TableCell>

                                <TableCell className="text-sm">
                                    {user.emailVerified ? "Verificado" : <span className="text-amber-700">Sin verificar</span>}
                                </TableCell>

                                <TableCell className="text-sm">
                                    {user.seller ? (
                                        <>
                                            <p>{user.seller.displayName}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {user.seller.deletedAt ? "Dado de baja" : `${user.seller.plan ?? "Sin plan"} · ${user.seller.listings} publ.`}
                                            </p>
                                        </>
                                    ) : (
                                        <span className="text-muted-foreground">—</span>
                                    )}
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-sm tabular-nums">
                                    {new Date(user.createdAt).toLocaleDateString("es-UY")}
                                </TableCell>

                                <TableCell className="text-right">
                                    <Link
                                        href={`/admin/usuarios/${user.id}`}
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