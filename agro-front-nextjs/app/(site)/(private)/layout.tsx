import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { VerifyEmailBanner } from "@/features/components/auth/verification/VerifyEmailBanner";
import { DashboardSidebar } from "@/features/components/dashboard/sidebar/DashboardSidebar";
import { AppBreadcrumb } from "@/features/components/global/breadcrumb/BreadCrumb-App";
import { Suspense } from "react";
import type { Metadata } from "next"

export const metadata: Metadata = {
    robots: { index: false, follow: false },
}

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider
            className="min-h-[calc(100svh-var(--header-height))]">

            <DashboardSidebar />

            <SidebarInset>

                {/* Alto fijo + items-center: botón, separador y breadcrumb siempre en la misma línea */}
                <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-stone-100 px-4">

                    {/* Cuadrado perfecto: sin w-fit ni padding asimétrico */}
                    <SidebarTrigger className="md:hidden size-8 shrink-0 rounded-sm bg-lime-600 w-fit pr-2 text-white " />

                    <Separator
                        orientation="vertical"
                        className="mx-2 my-auto data-[orientation=vertical]:h-6 bg-stone-300"
                    />

                    <Suspense fallback={null}>
                        <AppBreadcrumb />
                    </Suspense>

                </header>

                <main className="flex flex-1 flex-col gap-4 p-4">
                    <VerifyEmailBanner />
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}