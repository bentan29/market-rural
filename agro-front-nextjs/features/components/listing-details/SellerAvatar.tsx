"use client"

import Image from "next/image"
import { cloudinaryLogoLoader } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"

const initials = (name: string) =>
    name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "V"

type Props = {
    name: string
    logoPublicId: string | null
    className?: string
}

//- Logo del vendedor, o sus iniciales si no subió uno
export function SellerAvatar({ name, logoPublicId, className }: Props) {
    return (
        <span
            className={cn(
                "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-sm text-sm font-bold",
                logoPublicId ? "border border-stone-200 bg-white" : "bg-stone-200 text-stone-700",
                className,
            )}
        >
            {logoPublicId ? (
                <Image
                    loader={cloudinaryLogoLoader}
                    src={logoPublicId}
                    alt={name}
                    fill
                    sizes="48px"
                    className="object-contain"
                />
            ) : (
                initials(name)
            )}
        </span>
    )
}