import type { Metadata } from "next"
import { Suspense } from "react"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppBreadcrumb } from "@/features/components/global/breadcrumb/BreadCrumb-App"
import { AdminSidebar } from "@/features/components/admin/sidebar/AdminSidebar"

export const metadata: Metadata = {
    title: "Administración",
    robots: { index: false, follow: false },
}

//- El rol se controla en proxy.ts (navegación) y en Nest con AdminGuard (seguridad real)
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider className="min-h-[calc(100svh-var(--header-height))]">

            {/* usePathname() necesita Suspense: la ruta recién se conoce al pedir la página */}
            <Suspense fallback={null}>
                <AdminSidebar />
            </Suspense>

            <SidebarInset>
                <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-stone-100 p-4">

                    <SidebarTrigger className="md:hidden size-8 shrink-0 rounded-sm bg-amber-600 w-fit pr-2 text-white" />


                    <Separator
                        orientation="vertical"
                        className="mx-2 my-auto data-[orientation=vertical]:h-6 bg-stone-300"
                    />

                    <Suspense fallback={null}>
                        <AppBreadcrumb />
                    </Suspense>
                </header>

                <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
            </SidebarInset>

        </SidebarProvider>
    )
}