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
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { IconSvgElement } from "@hugeicons/react"
import {
    Sidebar,
    SidebarContent,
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
        </Sidebar>
    )
}