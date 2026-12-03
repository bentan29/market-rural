import type { Metadata } from "next"
import { Suspense } from "react"
import { requireUser } from "@/lib/auth/get-user"
import { AccountProfileForm } from "@/features/components/auth/forms/AccountProfileForm"

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false, follow: false } }

async function Content() {
    
    const user = await requireUser()

    return (
        <AccountProfileForm
            fullName={user.fullName ?? ""}
            email={user.email}
            emailVerified={user.emailVerified}
        />
    )
}

export default function ConfiguracionPage() {
    return (
        <div className="mx-auto w-full max-w-xl p-4 md:p-6">
            <Suspense fallback={<div className="h-80 rounded-sm border border-white/15 bg-teal-950/40" />}>
                <Content />
            </Suspense>
        </div>
    )
}