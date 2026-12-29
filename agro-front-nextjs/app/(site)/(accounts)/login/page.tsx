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

//- Mismo tamaño aproximado que la tarjeta: no salta nada cuando aparece
function LoginSkeleton() {
    return <div aria-hidden className="h-176 animate-pulse rounded-md bg-white/10" />
}

//- Lee ?next= (lo agrega proxy.ts) para volver a donde estaba la persona después de ingresar
async function LoginContent({ searchParams }: Props) {
    const { next } = await searchParams
    return <LoginFormApp next={Array.isArray(next) ? next[0] : next} />
}

export default function LoginPage({ searchParams }: Props) {
    return (
        <div className="relative flex min-h-[calc(100svh-var(--header-height))] items-center justify-center overflow-hidden bg-teal-950 p-6 md:p-10">

            <AuthBackground />

            <div className="relative z-10 w-full max-w-4xl">
                {/* Lee cookies y consulta al backend: el formulario solo se muestra si NO hay sesión */}
                <Suspense fallback={<LoginSkeleton />}>
                    <RedirectIfLoggedIn searchParams={searchParams}>
                        <LoginContent searchParams={searchParams} />
                    </RedirectIfLoggedIn>
                </Suspense>
            </div>
        </div>
    )
}