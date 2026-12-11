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
                    <SidebarTrigger className="-ml-1 md:hidden" />
                    <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                    <Suspense fallback={null}>
                        <AppBreadcrumb />
                    </Suspense>
                </header>

                <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
            </SidebarInset>
            
        </SidebarProvider>
    )
}