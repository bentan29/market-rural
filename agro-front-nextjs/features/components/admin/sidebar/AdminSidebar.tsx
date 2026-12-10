"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { DashboardSquare01Icon, AccountSetting02Icon, TractorIcon, PaymentSuccess01Icon, Award05Icon } from "@hugeicons/core-free-icons"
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

//- Se van sumando a medida que armamos cada parte
const ITEMS: Item[] = [
    { title: "Panel", url: "/admin", icon: DashboardSquare01Icon },
    { title: "Usuarios", url: "/admin/usuarios", icon: AccountSetting02Icon },
    { title: "Publicaciones", url: "/admin/publicaciones", icon: TractorIcon },
    { title: "Suscripciones", url: "/admin/suscripciones", icon: PaymentSuccess01Icon },
    { title: "Planes", url: "/admin/planes", icon: Award05Icon },
]

export function AdminSidebar() {
    const pathname = usePathname()

    const isActive = (url: string) =>
        url === "/admin" ? pathname === url : pathname === url || pathname.startsWith(`${url}/`)

    return (
        <Sidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]!">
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