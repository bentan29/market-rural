"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    DashboardSquare01Icon,
    AccountSetting02Icon,
    TractorIcon,
    PaymentSuccess01Icon,
    Award05Icon,
    Mail01Icon,
    ComputerIcon,
    Home01Icon,
    ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { IconSvgElement } from "@hugeicons/react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

type Item = { title: string; url: string; icon: IconSvgElement }

const ITEMS: Item[] = [
    { title: "Panel", url: "/admin", icon: DashboardSquare01Icon },
    { title: "Usuarios", url: "/admin/usuarios", icon: AccountSetting02Icon },
    { title: "Publicaciones", url: "/admin/publicaciones", icon: TractorIcon },
    { title: "Consultas", url: "/admin/consultas", icon: Mail01Icon },
    { title: "Suscripciones", url: "/admin/suscripciones", icon: PaymentSuccess01Icon },
    { title: "Planes", url: "/admin/planes", icon: Award05Icon },
    { title: "Sesiones", url: "/admin/sesiones", icon: ComputerIcon },
]

export function AdminSidebar() {
    const pathname = usePathname()

    const isActive = (url: string) =>
        url === "/admin" ? pathname === url : pathname === url || pathname.startsWith(`${url}/`)

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Administración</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {ITEMS.map((item) => (
                                <SidebarMenuItem key={item.url}>
                                    <SidebarMenuButton
                                        isActive={isActive(item.url)}
                                        render={<Link href={item.url} />}
                                    >
                                        <HugeiconsIcon icon={item.icon} size={18} strokeWidth={1.8} />
                                        <span>{item.title}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t p-3">
                <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-11 items-center justify-between gap-2 rounded-sm bg-teal-950 px-3.5 text-sm font-semibold text-white outline-none transition-colors hover:bg-teal-900 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
                >
                    <span className="flex items-center gap-2.5">
                        <HugeiconsIcon icon={Home01Icon} size={18} strokeWidth={1.8} className="text-lime-400" />
                        Ir al sitio
                    </span>
                    <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        size={18}
                        strokeWidth={1.8}
                        className="text-lime-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                </Link>
            </SidebarFooter>
        </Sidebar>
    )
}