import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthBackground } from "@/features/components/auth/AuthBackground"
import { RedirectIfLoggedIn } from "@/features/components/auth/RedirectIfLoggedIn"
import { RegisterFormApp } from "@/features/components/auth/forms/RegisterForm-App"

export const metadata: Metadata = {
    title: "Crear cuenta",
    robots: { index: false, follow: false },
}

type Props = {
    searchParams: Promise<{ next?: string | string[] }>
}

//- Mismo tamaño aproximado que la tarjeta: no salta nada cuando aparece
function RegisterSkeleton() {
    return <div aria-hidden className="h-208 animate-pulse rounded-md bg-white/10" />
}

export default function RegistrarmePage({ searchParams }: Props) {
    return (
        <div className="relative flex min-h-[calc(100svh-var(--header-height))] items-center justify-center overflow-hidden bg-teal-950 p-6 md:p-10">

            <AuthBackground />

            <div className="relative z-10 w-full max-w-4xl">
                {/* Lee cookies y consulta al backend: el formulario solo se muestra si NO hay sesión */}
                <Suspense fallback={<RegisterSkeleton />}>
                    <RedirectIfLoggedIn searchParams={searchParams}>
                        <RegisterFormApp />
                    </RedirectIfLoggedIn>
                </Suspense>
            </div>
        </div>
    )
}