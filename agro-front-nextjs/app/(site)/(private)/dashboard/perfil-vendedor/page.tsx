import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { requireUser } from "@/lib/auth/get-user"
import { getMySeller } from "@/features/actions/private/seller/get-my-seller.action"
import { SellerFormApp } from "@/features/components/dashboard/registro-vendedor/RegisterSellerForm-App"

export const metadata: Metadata = { title: "Perfil de vendedor", robots: { index: false, follow: false } }

async function Content() {
    const user = await requireUser()
    if (user.role !== "SELLER") redirect("/dashboard/registro-vendedor")

    const seller = await getMySeller()
    if (!seller) redirect("/dashboard/registro-vendedor")

    return (
        <div className="space-y-4">
            <p className="text-sm text-stone-600">
                Tu página pública:{" "}
                <Link href={`/agente/${seller.slug}`} className="font-medium text-brand underline underline-offset-4">
                    /agente/{seller.slug}
                </Link>
            </p>

            <SellerFormApp
                edit
                defaultValues={{
                    displayName: seller.displayName,
                    about: seller.about ?? "",
                    whatsapp: seller.whatsapp ?? "",
                    // website: seller.website ?? "",
                    country: seller.country,
                    location: seller.location,
                }}
                images={{
                    logoPublicId: seller.logoPublicId,
                    bannerPublicId: seller.bannerPublicId,
                    canUseBanner: seller.canUseBanner,
                }}
            />
        </div>
    )
}

export default function PerfilVendedorPage() {
    return (
        <div className="mx-auto w-full max-w-xl p-4 md:p-6">
            <Suspense fallback={<div className="h-128 rounded-sm border border-white/15 bg-teal-950/40" />}>
                <Content />
            </Suspense>
        </div>
    )
}