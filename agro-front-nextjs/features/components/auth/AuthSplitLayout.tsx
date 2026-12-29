import Image from "next/image"
import type { ReactNode } from "react"

type Props = {
    /** Máquina del lado izquierdo (PNG con fondo transparente) */
    image: string
    imageAlt?: string
    /** Titular de la parte de arriba del panel de la imagen */
    heading?: ReactNode
    /** Bajada debajo del titular */
    description?: string
    children: ReactNode
}

//- Paisaje en capas: cielo, colinas y campo. Va pegado abajo y se recorta por los costados si el panel es más ancho
function LandscapeBackground() {
    return (
        <svg
            aria-hidden
            viewBox="0 0 448 730"
            preserveAspectRatio="xMidYMax slice"
            className="pointer-events-none absolute inset-0 size-full"
        >
            <defs>
                <linearGradient id="auth-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fafaf9" />
                    <stop offset="0.7" stopColor="#e7e5e4" />
                    <stop offset="1" stopColor="#d6d3d1" />
                </linearGradient>
                <linearGradient id="auth-ground" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#134e4a" />
                    <stop offset="1" stopColor="#0b3532" />
                </linearGradient>
            </defs>

            <rect width="448" height="730" fill="url(#auth-sky)" />

            {/* Sol en líneas */}
            <circle cx="336" cy="196" r="40" fill="#ecfccb" />
            <circle cx="336" cy="196" r="64" fill="none" stroke="#a3e635" strokeWidth="1.5" opacity="0.55" />
            <circle cx="336" cy="196" r="90" fill="none" stroke="#a3e635" strokeWidth="1.5" opacity="0.3" />

            {/* Nubes lineales */}
            <g stroke="#fff" strokeLinecap="round">
                <path d="M40 300 h86" strokeWidth="7" />
                <path d="M70 318 h60" strokeWidth="5" opacity="0.7" />
                <path d="M260 352 h70" strokeWidth="6" />
                <path d="M286 368 h44" strokeWidth="4" opacity="0.7" />
            </g>

            {/* Colinas en capas, de lejos a cerca */}
            <path d="M0 470 C70 418 150 430 230 456 S380 474 448 428 L448 730 L0 730Z" fill="#e7e5e4" />
            <path d="M0 470 C70 418 150 430 230 456 S380 474 448 428" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
            <path d="M0 520 C80 474 170 490 250 512 S392 528 448 486 L448 730 L0 730Z" fill="#d6d3d1" />
            <path d="M0 520 C80 474 170 490 250 512 S392 528 448 486" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7" />
            <path d="M0 580 C90 540 190 556 270 576 S400 590 448 560 L448 730 L0 730Z" fill="#a8a29e" />
            <path d="M0 580 C90 540 190 556 270 576 S400 590 448 560" fill="none" stroke="#fff" strokeWidth="2" opacity="0.5" />
            <path d="M0 626 C100 596 200 608 280 624 S404 634 448 612 L448 730 L0 730Z" fill="#134e4a" />
            <path d="M0 668 C120 654 330 658 448 666 L448 730 L0 730Z" fill="url(#auth-ground)" />

            {/* Surcos del campo */}
            <g stroke="#a3e635" strokeWidth="1.6" opacity="0.22">
                <line x1="224" y1="618" x2="-60" y2="730" />
                <line x1="224" y1="618" x2="20" y2="730" />
                <line x1="224" y1="618" x2="100" y2="730" />
                <line x1="224" y1="618" x2="170" y2="730" />
                <line x1="224" y1="618" x2="224" y2="730" />
                <line x1="224" y1="618" x2="278" y2="730" />
                <line x1="224" y1="618" x2="348" y2="730" />
                <line x1="224" y1="618" x2="428" y2="730" />
                <line x1="224" y1="618" x2="508" y2="730" />
            </g>
        </svg>
    )
}

export function AuthSplitLayout({
    image,
    imageAlt = "",
    heading = (
        <>
            Tu próxima máquina <span className="text-lime-600">te está esperando.</span>
        </>
    ),
    description = "Comprá, vendé y alquilá maquinaria y repuestos en toda la región.",
    children,
}: Props) {
    return (
        //- @container: el lado de la imagen aparece según el ancho de la tarjeta, no el de la pantalla
        <div className="@container mx-auto w-full max-w-4xl">
            <div className="grid overflow-hidden rounded-md bg-white shadow-2xl @2xl:grid-cols-2">

                {/* Panel de la máquina: solo cuando la tarjeta es lo bastante ancha */}
                <div className="relative isolate hidden min-h-[34rem] overflow-hidden bg-stone-100 @2xl:block">

                    <LandscapeBackground />

                    {/* Titular sobre el cielo */}
                    <div className="relative z-10 p-8 text-teal-950">
                        <span aria-hidden className="mb-4 block h-0.5 w-12 bg-lime-500" />
                        <p className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                            {heading}
                        </p>
                        <p className="mt-3 max-w-xs text-sm text-stone-600">{description}</p>
                    </div>

                    <Image
                        src={image}
                        alt={imageAlt}
                        fill
                        priority
                        sizes="(min-width: 896px) 448px, 0px"
                        className="z-0 object-contain object-bottom px-2 pb-5"
                    />
                </div>

                {/* Formulario */}
                <div className="flex flex-col justify-center p-6 sm:p-8 md:p-10">
                    {children}
                </div>
            </div>
        </div>
    )
}