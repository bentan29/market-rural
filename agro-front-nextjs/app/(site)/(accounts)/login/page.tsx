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

export default function LoginPage({ searchParams }: Props) {
    return (
        <div className="relative flex min-h-[calc(100svh-var(--header-height))] items-center justify-center overflow-hidden bg-teal-950 p-6 md:p-10">
            
            <AuthBackground /> 

            {/* Lee cookies y consulta al backend: por eso va dentro de un Suspense */}
            <Suspense fallback={null}>
                <RedirectIfLoggedIn searchParams={searchParams} />
            </Suspense>


            <div className="relative z-10 w-full max-w-md">
                <LoginFormApp />
            </div>
        </div>
    );
}