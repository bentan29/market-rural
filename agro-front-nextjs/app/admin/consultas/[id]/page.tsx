import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { buttonVariants } from "@/components/ui/button"
import { getAdminInquiry } from "@/features/actions/admin/inquiries/admin-inquiries.queries"
import { DeliveryBadge } from "@/features/components/admin/inquiries/AdminInquiriesTable"
import { DeleteInquiryButton } from "@/features/components/admin/inquiries/DeleteInquiryButton"
import { formatDateTime } from "@/features/helpers/format-date-time"
import { cn } from "@/lib/utils"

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

async function InquiryDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const result = await getAdminInquiry(id)

    if (!result.ok) {
        if (result.status === 401) redirect(`/login?next=/admin/consultas/${id}`)
        if (result.status === 404) notFound()
        return (
            <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {result.message}
            </p>
        )
    }

    const inquiry = result.data

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold">Consulta de {inquiry.name}</h1>
                    <p className="text-sm text-muted-foreground">{formatDateTime(inquiry.createdAt)}</p>
                    <div className="pt-1"><DeliveryBadge inquiry={inquiry} /></div>
                </div>

                <div className="flex gap-2">
                    <Link href="/admin/consultas" className={cn(buttonVariants({ variant: "outline" }), "rounded-sm")}>
                        Volver
                    </Link>
                    <DeleteInquiryButton id={inquiry.id} />
                </div>
            </div>

            <Block title="Mensaje">
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{inquiry.message}</p>
            </Block>

            {inquiry.notifyError && (
                <Block title="Error de envío">
                    <p className="whitespace-pre-wrap break-words font-mono text-xs text-destructive">{inquiry.notifyError}</p>
                </Block>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <Block title="Quién consulta">
                    <dl>
                        <Row label="Nombre" value={inquiry.name} />
                        <Row label="Email" value={inquiry.email} />
                        <Row label="WhatsApp" value={inquiry.whatsapp ?? "—"} />
                        <Row
                            label="Cuenta"
                            value={
                                inquiry.user ? (
                                    <Link href={`/admin/usuarios/${inquiry.user.id}`} className="underline-offset-4 hover:underline">
                                        Ver usuario
                                    </Link>
                                ) : (
                                    "Sin cuenta"
                                )
                            }
                        />
                    </dl>
                </Block>

                <Block title="Destino">
                    <dl>
                        <Row
                            label="Publicación"
                            value={
                                <Link href={`/admin/publicaciones/${inquiry.listing.id}`} className="underline-offset-4 hover:underline">
                                    {inquiry.listing.title}
                                </Link>
                            }
                        />
                        <Row
                            label="Vendedor"
                            value={
                                <Link href={`/admin/usuarios/${inquiry.seller.userId}`} className="underline-offset-4 hover:underline">
                                    {inquiry.seller.displayName}
                                </Link>
                            }
                        />
                        <Row label="Leída por el vendedor" value={formatDateTime(inquiry.readAt)} />
                        <Row label="Email enviado" value={formatDateTime(inquiry.emailSentAt)} />
                        <Row label="WhatsApp enviado" value={formatDateTime(inquiry.whatsappSentAt)} />
                    </dl>
                </Block>
            </div>
        </div>
    )
}

export default function AdminInquiryPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="pb-10">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-muted" />}>
                <InquiryDetail params={params} />
            </Suspense>
        </div>
    )
}