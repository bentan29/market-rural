import { Suspense } from "react"
import { RedirectIfLoggedIn } from "@/features/components/auth/RedirectIfLoggedIn"
import { LoginFormApp } from "@/features/components/auth/login/LoginForm-App"
import TopographyBackground from "@/features/components/animations/Topography-background"

type Props = {
    searchParams: Promise<{ next?: string | string[] }>
}

export default function LoginPage({ searchParams }: Props) {
    return (
        <div className="relative flex min-h-[calc(100svh-var(--header-height))] items-center justify-center overflow-hidden bg-teal-950 p-6 md:p-10">
            {/* <AuthBackground /> */}

            {/* Lee cookies y consulta al backend: por eso va dentro de un Suspense */}
            <Suspense fallback={null}>
                <RedirectIfLoggedIn searchParams={searchParams} />
            </Suspense>

            <div className="absolute inset-0 z-0">
                <TopographyBackground />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <LoginFormApp />
            </div>
        </div>
    );
}