import { AccountSetting02Icon, Award05Icon, DashboardSquare01Icon, FavouriteIcon, Message01Icon, PaymentSuccess01Icon, SendIcon, Store01Icon, TractorIcon } from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

export type NavItem = {
  title: string
  url: string
  icon?: IconSvgElement
  badge?: number
  items?: {
    title: string
    url: string
  }[]
}

export const data: {
  userMenus: NavItem[]
  sellerMenus: NavItem[]
} = {


  userMenus: [
    {
      title: "Panel",
      url: "/dashboard",
      icon: DashboardSquare01Icon,
    },
    {
      title: "Cuenta",
      url: "/cuenta",
      icon: AccountSetting02Icon,
      items: [
        { title: "Configuración", url: "/cuenta/configuracion" },
        { title: "Cambiar contraseña", url: "/cuenta/cambiar-contrasena" },
      ],
    },
    {
      title: "Mis favoritos",
      url: "/dashboard/favoritos",
      icon: FavouriteIcon,
    },
    {
      title: "Consultas",
      url: "/dashboard/consultas",
      icon: Message01Icon
    },
  ],


  sellerMenus: [
    {
      title: "Perfil de vendedor",
      url: "/dashboard/perfil-vendedor",
      icon: Store01Icon,
    },
    {
      title: "Publicaciones",
      url: "/dashboard/publicaciones",
      icon: TractorIcon,
    },
    {
      title: "Suscripción",
      url: "/dashboard/suscripcion",
      icon: PaymentSuccess01Icon,
    },
  ],
}