import type { Metadata } from "next"
import { Suspense } from "react"
import { RedirectIfLoggedIn } from "@/features/components/auth/RedirectIfLoggedIn"
import { LoginFormApp } from "@/features/components/auth/forms/LoginForm-App"
import { AuthBackground } from "@/features/components/auth/AuthBackground"

export const metadata: Metadata = {
    title: "Ingresar",
    robots: { index: false, follow: false },
}

type Props = {
    searchParams: Promise<{ next?: string | string[] }>
}

//- Mismo tamaño aproximado que el formulario: no salta nada cuando aparece
function LoginSkeleton() {
    return <div aria-hidden className="h-112 animate-pulse rounded-sm border border-white/15 bg-white/5" />
}

export default function LoginPage({ searchParams }: Props) {
    return (
        <div className="relative flex min-h-[calc(100svh-var(--header-height))] items-center justify-center overflow-hidden bg-teal-950 p-6 md:p-10">

            <AuthBackground />

            <div className="relative z-10 w-full max-w-md">
                {/* Lee cookies y consulta al backend: el formulario solo se muestra si NO hay sesión */}
                <Suspense fallback={<LoginSkeleton />}>
                    <RedirectIfLoggedIn searchParams={searchParams}>
                        <LoginFormApp />
                    </RedirectIfLoggedIn>
                </Suspense>
            </div>
        </div>
    );
}