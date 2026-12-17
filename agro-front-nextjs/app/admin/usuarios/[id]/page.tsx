import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getAdminUser } from "@/features/actions/admin/users/admin-users.queries"
import { ROLE_BADGE } from "@/features/components/admin/users/AdminUsersTable"
import { UserAdminActions } from "@/features/components/admin/users/UserAdminActions"
import { UserEditForm } from "@/features/components/admin/users/UserEditForm"
import { cn } from "@/lib/utils"
import { PauseSellerListingsButton } from "@/features/components/admin/users/PauseSellerListingsButton"
import { SellerImagesAdmin } from "@/features/components/admin/users/SellerImagesAdmin"

const fmt = (date: string | null) =>
    date ? new Date(date).toLocaleString("es-UY", { dateStyle: "short", timeStyle: "short" }) : "—"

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

async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const result = await getAdminUser(id)

    if (!result.ok) {
        if (result.status === 401) redirect(`/login?next=/admin/usuarios/${id}`)
        if (result.status === 404 || result.status === 400) notFound()
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const user = result.data
    const role = ROLE_BADGE[user.role]

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold">{user.fullName ?? "Sin nombre"}</h1>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Badge className={cn("rounded-sm font-semibold", role.className)}>{role.label}</Badge>
                        {!user.isActive && <Badge variant="destructive" className="rounded-sm">Bloqueado</Badge>}
                        {!user.emailVerified && <Badge variant="outline" className="rounded-sm">Email sin verificar</Badge>}
                        {user.hasGoogle && <Badge variant="outline" className="rounded-sm">Google</Badge>}
                    </div>
                </div>

                <Link href="/admin/usuarios" className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}>
                    Volver
                </Link>
            </div>

            <Block title="Acciones">
                <UserAdminActions
                    id={user.id}
                    isActive={user.isActive}
                    emailVerified={user.emailVerified}
                    isSelf={user.isSelf}
                    sessionsCount={user.sessions.length}
                />
            </Block>

            <Block title="Editar datos">
                <UserEditForm
                    key={user.updatedAt}
                    id={user.id}
                    fullName={user.fullName}
                    email={user.email}
                    hasGoogle={user.hasGoogle}
                />
            </Block>

            <div className="grid gap-6 lg:grid-cols-2">
                <Block title="Cuenta">
                    <dl>
                        <Row label="Alta" value={fmt(user.createdAt)} />
                        <Row label="Email verificado" value={fmt(user.emailVerifiedAt)} />
                        <Row label="Ingreso" value={[user.hasPassword && "Contraseña", user.hasGoogle && "Google"].filter(Boolean).join(" + ") || "—"} />
                        <Row label="Favoritos" value={user.counts.favorites} />
                        <Row label="Consultas enviadas" value={user.counts.inquiries} />
                    </dl>
                </Block>

                <Block title="Vendedor">
                    {user.seller ? (
                        <dl>
                            <Row label="Nombre público" value={user.seller.displayName} />
                            <Row label="Ubicación" value={`${user.seller.location} (${user.seller.country})`} />
                            <Row label="WhatsApp" value={user.seller.whatsapp ?? "—"} />
                            <Row label="Publicaciones" value={user.seller.listings} />
                            <Row label="Estado" value={user.seller.deletedAt ? `De baja (${fmt(user.seller.deletedAt)})` : "Activo"} />
                            <Row label="Plan" value={user.seller.subscription?.plan ?? "Sin plan"} />
                            {user.seller.subscription && (
                                <>
                                    <Row label="Suscripción" value={user.seller.subscription.status + (user.seller.subscription.isComplimentary ? " (cortesía)" : "")} />
                                    <Row label="Vence" value={fmt(user.seller.subscription.expiresAt)} />
                                </>
                            )}
                            <SellerImagesAdmin
                                userId={user.id}
                                logoPublicId={user.seller.logoPublicId}
                                bannerPublicId={user.seller.bannerPublicId}
                            />
                            <div className="flex flex-wrap gap-2 pt-3">
                                <Link
                                    href={`/admin/publicaciones?seller=${user.seller.id}`}
                                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-sm")}
                                >
                                    Ver publicaciones
                                </Link>
                                <PauseSellerListingsButton sellerId={user.seller.id} userId={user.id} />
                            </div>
                        </dl>

                    ) : (
                        <p className="text-sm text-muted-foreground">No es vendedor.</p>
                    )}
                </Block>
            </div>

            <Block title={`Sesiones activas (${user.sessions.length})`}>
                {user.sessions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin sesiones abiertas.</p>
                ) : (
                    <ul className="divide-y text-sm">
                        {user.sessions.map((s) => (
                            <li key={s.id} className="py-2">
                                <p className="truncate">{s.userAgent ?? "Dispositivo desconocido"}</p>
                                <p className="text-xs text-muted-foreground">
                                    {s.ipAddress ?? "IP desconocida"} · inició {fmt(s.createdAt)}
                                    {s.rotatedAt && ` · última renovación ${fmt(s.rotatedAt)}`}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </Block>
        </div>
    )
}

export default function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="pb-10">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <UserDetail params={params} />
            </Suspense>
        </div>
    )
}