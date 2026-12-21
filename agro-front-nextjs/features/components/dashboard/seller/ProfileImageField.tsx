"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Add02Icon, Cancel01Icon, LoaderIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "@/components/ui/toast"
import { ACCEPTED_IMAGE_TYPES, uploadProfileImage, type UploadedImage } from "@/features/actions/private/images/upload-image"
import { saveSellerImagesAction, type SellerImagesInput } from "@/features/actions/private/seller/seller-profile.actions"
import { cloudinaryBannerLoader, cloudinaryLogoLoader } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"

type Kind = "logo" | "banner"

type Props = {
    logoPublicId: string | null
    bannerPublicId: string | null
    /** Su plan permite banner y la suscripción está vigente */
    canUseBanner: boolean
}

const payload = (kind: Kind, value: UploadedImage | null): SellerImagesInput =>
    kind === "logo" ? { logo: value } : { banner: value }

//- Subir / cambiar / quitar una imagen: se guarda sola, sin esperar al botón del formulario
function useProfileImage(kind: Kind, initial: string | null) {
    const [current, setCurrent] = useState(initial)
    const [busy, setBusy] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const names = kind === "logo" ? { label: "Logo" } : { label: "Banner" }

    async function save(image: UploadedImage | null, success: string) {
        const result = await saveSellerImagesAction(payload(kind, image))
        if (!result.ok) {
            toast.add({ type: "error", description: result.message })
            return
        }
        setCurrent(kind === "logo" ? result.data.logoPublicId : result.data.bannerPublicId)
        toast.add({ type: "success", description: success })
    }

    async function pick(file: File | undefined) {
        if (!file) return
        setBusy(true)
        try {
            const uploaded = await uploadProfileImage(kind, file)
            await save(uploaded, `${names.label} actualizado`)
        } catch (error) {
            toast.add({
                type: "error",
                description: error instanceof Error ? error.message : "No pudimos subir la imagen",
            })
        } finally {
            setBusy(false)
        }
    }

    async function remove() {
        setBusy(true)
        try {
            await save(null, `${names.label} quitado`)
        } finally {
            setBusy(false)
        }
    }

    return { current, busy, inputRef, pick, remove, open: () => inputRef.current?.click() }
}

//- Botón chico sobre la imagen
const overlayButton =
    "inline-flex items-center gap-1 rounded-sm bg-teal-950/80 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-teal-900 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-lime-400/60"

const textButton =
    "text-xs font-semibold text-lime-300 underline-offset-4 hover:underline disabled:opacity-50 outline-none focus-visible:underline"

export function ProfileImagesEditor({ logoPublicId, bannerPublicId, canUseBanner }: Props) {
    const logo = useProfileImage("logo", logoPublicId)
    const banner = useProfileImage("banner", bannerPublicId)

    const fileInput = (image: ReturnType<typeof useProfileImage>) => (
        <input
            ref={image.inputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            className="sr-only"
            onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ""
                void image.pick(file)
            }}
        />
    )

    const spinner = (
        <span className="absolute inset-0 z-10 grid place-items-center bg-teal-950/60" role="status">
            <HugeiconsIcon icon={LoaderIcon} size={22} className="animate-spin text-white" />
            <span className="sr-only">Procesando imagen</span>
        </span>
    )

    return (
        <div className="space-y-3">
            <div className="space-y-1">
                <p className="text-sm font-medium text-white">Imágenes del perfil</p>
                <p className="text-xs text-white/60">Se guardan al subirlas. Así se ve tu página pública.</p>
            </div>

            <div className="overflow-hidden rounded-sm border border-white/15 bg-white/5">

                {/* Banner */}
                <div className="relative aspect-44/9 min-h-28 w-full overflow-hidden bg-linear-to-br from-teal-900 to-teal-800">
                    <div
                        aria-hidden
                        className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-size-[22px_22px]"
                    />

                    {banner.current && (
                        <Image
                            loader={cloudinaryBannerLoader}
                            src={banner.current}
                            alt="Banner"
                            fill
                            sizes="(min-width: 640px) 576px, 100vw"
                            className={cn("object-cover", !canUseBanner && "opacity-40")}
                        />
                    )}

                    {/* Sin banner: invitación a subirlo, o aviso si el plan no lo incluye */}
                    {!banner.current &&
                        (canUseBanner ? (
                            <button
                                type="button"
                                onClick={banner.open}
                                disabled={banner.busy}
                                className="absolute inset-0 grid place-items-center text-white/70 transition-colors hover:text-white focus-visible:text-white outline-none"
                            >
                                <span className="flex flex-col items-center gap-1 px-4 text-center text-xs font-medium">
                                    <HugeiconsIcon icon={Add02Icon} size={20} />
                                    Subir banner
                                </span>
                            </button>
                        ) : (
                            <p className="absolute inset-0 grid place-items-center px-6 text-center text-xs text-white/60">
                                El banner está disponible en los planes Profesional y Empresa.
                            </p>
                        ))}

                    {banner.current && !canUseBanner && (
                        <p className="absolute inset-x-3 bottom-3 rounded-sm bg-amber-400/90 px-2.5 py-1.5 text-xs font-medium text-stone-900">
                            Tu plan actual no incluye banner: no se muestra en tu perfil.
                        </p>
                    )}

                    {/* Acciones del banner */}
                    {banner.current && (
                        <div className="absolute right-2 top-2 z-10 flex gap-1.5">
                            {canUseBanner && (
                                <button type="button" onClick={banner.open} disabled={banner.busy} className={overlayButton}>
                                    Cambiar
                                </button>
                            )}
                            <button type="button" onClick={banner.remove} disabled={banner.busy} className={overlayButton}>
                                <HugeiconsIcon icon={Cancel01Icon} size={12} />
                                Quitar
                            </button>
                        </div>
                    )}

                    {banner.busy && spinner}
                    {fileInput(banner)}
                </div>

                {/* Logo, superpuesto al banner */}
                <div className="flex items-end gap-4 px-4 pb-4">
                    <div className="relative -mt-10 size-24 shrink-0 overflow-hidden rounded-sm border-4 border-teal-950 bg-white shadow-sm sm:-mt-12 sm:size-28">
                        {logo.current ? (
                            <Image
                                loader={cloudinaryLogoLoader}
                                src={logo.current}
                                alt="Logo"
                                fill
                                sizes="112px"
                                className="object-contain"
                            />
                        ) : (
                            <button
                                type="button"
                                onClick={logo.open}
                                disabled={logo.busy}
                                aria-label="Subir logo"
                                className="grid size-full place-items-center bg-stone-100 text-stone-500 transition-colors hover:bg-stone-200 outline-none focus-visible:ring-2 focus-visible:ring-lime-500"
                            >
                                <HugeiconsIcon icon={Add02Icon} size={24} />
                            </button>
                        )}
                        {logo.busy && spinner}
                        {fileInput(logo)}
                    </div>

                    <div className="min-w-0 space-y-1 pt-3">
                        <p className="text-sm font-semibold text-white">Logo o foto de perfil</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <button type="button" onClick={logo.open} disabled={logo.busy} className={textButton}>
                                {logo.current ? "Cambiar" : "Subir"}
                            </button>
                            {logo.current && (
                                <button type="button" onClick={logo.remove} disabled={logo.busy} className={cn(textButton, "text-white/70")}>
                                    Quitar
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-1 text-xs text-white/50">
                <p>JPG, PNG o WebP. El logo se muestra en un cuadrado.</p>
                <p>
                    Banner recomendado: 2200 × 450 px. Dejá los textos y lo importante en el centro: en celulares se recortan los costados.
                </p>
            </div>
        </div>
    )
}