// GlobalNavBar.tsx
import Link from "next/link"
import { NavLinks } from "./NavLinks"
import { Accountsmenu } from "./Accounts-menu"
import { Suspense } from "react"
import Image from "next/image"

export const GlobalNavBar = () => {
    return (
        <header
            className="
                sticky top-0 z-50 w-full border-b border-white/10
                bg-[#081D18]
                shadow-md shadow-black/20
                grid grid-cols-[1fr_auto]
                md:flex md:h-(--header-height) md:items-center md:justify-between md:px-8
            "
        >
            {/* Logo */}
            <Link
                href="/"
                aria-label="Corbench, marketplace de maquinarias - Inicio"
                className="flex h-14 items-center gap-2.5 px-4 md:order-1 md:h-auto md:px-0"
            >
                <Image
                    src="/images/logos/logo-navidad.png"
                    alt=""
                    width={36}
                    height={36}
                    priority
                    className="size-9 shrink-0"
                />
                <div className="flex flex-col leading-tight">
                    <span className="text-lg font-bold tracking-wide text-white">
                        COR<span className="text-lime-300">BENCH</span>
                    </span>
                    <span className="text-[11px] font-extralight text-white/80">
                        Marketplace de Maquinarias
                    </span>
                </div>
            </Link>

            {/* Cuentas */}
            <div className="flex h-14 items-center px-4 md:order-3 md:h-auto md:px-0">
                <Accountsmenu />
            </div>

            {/* Links: en celular, barra propia a todo el ancho con un tono más oscuro que el resto.
                En escritorio van al centro, sin fondo */}
            <div
                className="
                    col-span-2 h-11 border-t border-white/10
                    bg-black/25
                    md:order-2 md:col-auto md:mx-8 md:h-full md:border-t-0 md:bg-transparent
                "
            >
                <Suspense fallback={<div aria-hidden className="h-full min-h-10 w-full md:w-72" />}>
                    <NavLinks />
                </Suspense>
            </div>
        </header>
    )
}