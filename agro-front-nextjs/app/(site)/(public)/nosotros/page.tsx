import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { COUNTRIES_SENTENCE } from "@/features/constants/catalog/countries"
import { cn } from "@/lib/utils"
import { LEGAL } from "@/features/constants/site/legal"
import { createMetadata } from "@/features/constants/site/seo"
import { ContactUsForm } from "@/features/components/nosotos/ContactUsForm"

export const metadata: Metadata = createMetadata({
    title: "Nosotros",
    description: `Corbench es un marketplace de maquinaria y repuestos para comprar, vender y alquilar en ${COUNTRIES_SENTENCE}.`,
    path: "/nosotros",
})

//- Opcional: sumá a las personas del equipo. Mientras la lista esté vacía, la sección no se muestra
const TEAM: readonly { name: string; role: string; bio: string }[] = []

const MISSION = "Conectar a vendedores con compradores de maquinaria y repuestos, de forma simple y directa."

const VISION = [
    "Ser el marketplace de maquinaria y repuestos más grande de Latinoamérica: el lugar al que acuden productores, contratistas y empresas cuando necesitan comprar, vender o alquilar una máquina, o conseguir la pieza que les falta.",
    "Para llegar ahí vamos a crecer país por país, sumando más vendedores y más publicaciones, y cuidando lo que hace valioso al sitio: información clara en cada aviso y cuentas verificadas, para que cada operación empiece con confianza.",
] as const

const AUDIENCES = [
    {
        title: "Para compradores",
        items: [
            "Buscá maquinaria y repuestos por tipo, país, año, precio, horas de uso y potencia.",
            "Mirá las fotos y los datos de cada publicación, y quién la publica.",
            "Consultale al vendedor desde la publicación (hace falta una cuenta con el email verificado).",
        ],
        cta: { href: "/maquinarias", label: "Ver el catálogo", primary: false },
    },
    {
        title: "Para vendedores",
        items: [
            "Creá tu cuenta y tu perfil de vendedor.",
            "Publicá maquinaria o repuestos, en venta o alquiler, con fotos y todos los datos.",
            "Recibí las consultas por email y, si cargás tu número, también por WhatsApp.",
        ],
        cta: { href: "/vender", label: "Empezar a vender", primary: true },
    },
] as const

const PRINCIPLES = [
    {
        title: "Contacto directo",
        text: "Comprador y vendedor hablan entre ellos y acuerdan las condiciones. No intervenimos en el pago ni en el traslado.",
    },
    {
        title: "Información a la vista",
        text: "Cada publicación muestra los datos clave y la ubicación, para que compares antes de escribir.",
    },
    {
        title: "Cuentas con email verificado",
        text: "Para enviar una consulta hay que confirmar el email: así reducimos el spam y los mensajes falsos.",
    },
] as const

const TIPS = [
    "Revisá la máquina o el repuesto en persona, o con un técnico de confianza.",
    "En los repuestos, confirmá que sean compatibles con tu modelo y si son nuevos, usados o reacondicionados.",
    "Pedí la documentación que acredite quién es el dueño.",
    "Desconfiá de los precios muy por debajo del mercado y de quien pide pagar por adelantado sin que veas lo que compras.",
    "Acordá por escrito las condiciones: precio, entrega y garantías.",
] as const

const HERO_IMAGE = "/images/banner/banner2.png"

const eyebrow = "flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em]"

export default function NosotrosPage() {
    return (
        <div className="bg-background">

            {/* Encabezado: misma imagen, mismo alto y misma estructura que el hero de /vender */}
            <header className="relative overflow-hidden bg-teal-950 text-white md:min-h-[min(500px,calc(100svh-64px))]">

                {/* La imagen se ancla a la derecha: si hay que recortar, se recorta por la izquierda */}
                <Image
                    src={HERO_IMAGE}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="
                        pointer-events-none object-cover object-right
                        opacity-50 md:opacity-100
                        mask-[linear-gradient(to_right,transparent_5%,black_75%)]
                    "
                />

                {/* Velo: asegura el contraste del texto sobre la foto */}
                <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-teal-950 via-teal-950/70 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-black/50 to-transparent" />

                <div className="relative z-10 mx-auto flex min-h-[inherit] w-full max-w-7xl flex-col justify-center gap-6 px-6 py-16 md:px-16">
                    <p className={cn(eyebrow, "text-white/70")}>
                        <span aria-hidden className="h-px w-10 bg-lime-400" />
                        Nosotros
                    </p>
                    <h1 className="max-w-2xl text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
                        Ponemos a la maquinaria en contacto con <span className="text-lime-400">quien la necesita.</span>
                    </h1>
                    <p className="max-w-xl text-lg text-white/75 md:text-xl">
                        {LEGAL.brand} es un marketplace de maquinaria y repuestos: quien tiene algo para vender o alquilar
                        lo publica, y quien lo busca lo encuentra y le escribe directo, en {COUNTRIES_SENTENCE}.
                    </p>
                </div>
            </header>

            <div className="mx-auto max-w-4xl space-y-16 px-6 py-14 md:px-8 md:py-20">

                <section aria-labelledby="mision-vision">
                    <h2 id="mision-vision" className={cn(eyebrow, "text-muted-foreground")}>
                        <span aria-hidden className="h-px w-10 bg-lime-500" />
                        Misión y visión
                    </h2>

                    <div className="mt-6 grid gap-8 md:grid-cols-5 md:gap-12">
                        <div className="border-t-2 border-teal-950 pt-4 md:col-span-2">
                            <h3 className="text-xl font-semibold text-teal-950">Misión</h3>
                            <p className="mt-3 text-lg leading-relaxed text-foreground/85">{MISSION}</p>
                        </div>

                        <div className="border-t-2 border-lime-500 pt-4 md:col-span-3">
                            <h3 className="text-xl font-semibold text-teal-950">Visión</h3>
                            <div className="mt-3 space-y-4 leading-relaxed text-foreground/85">
                                {VISION.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="que-hacemos">
                    <h2 id="que-hacemos" className={cn(eyebrow, "text-muted-foreground")}>
                        <span aria-hidden className="h-px w-10 bg-lime-500" />
                        Qué hacemos
                    </h2>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {AUDIENCES.map((audience) => (
                            <div key={audience.title} className="flex flex-col rounded-sm border border-teal-900/15 bg-card p-6">
                                <h3 className="text-xl font-semibold text-teal-950">{audience.title}</h3>

                                <ul className="mt-4 flex-1 list-disc space-y-2 pl-5 text-foreground/85 marker:text-lime-600">
                                    {audience.items.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>

                                <Link
                                    href={audience.cta.href}
                                    className={cn(
                                        "mt-6 inline-flex h-11 items-center justify-center rounded-sm px-5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                                        audience.cta.primary
                                            ? "bg-brand text-brand-foreground hover:bg-brand-hover"
                                            : "border border-teal-900/25 text-teal-950 hover:bg-teal-950/5",
                                    )}
                                >
                                    {audience.cta.label}
                                </Link>
                            </div>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="como-trabajamos">
                    <h2 id="como-trabajamos" className={cn(eyebrow, "text-muted-foreground")}>
                        <span aria-hidden className="h-px w-10 bg-lime-500" />
                        Cómo trabajamos
                    </h2>

                    <dl className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-3">
                        {PRINCIPLES.map((principle, index) => (
                            <div key={principle.title} className="border-t-2 border-teal-950 pt-4">
                                <dt className="flex items-baseline gap-3 text-lg font-semibold text-teal-950">
                                    <span aria-hidden className="font-mono text-xs text-lime-700">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    {principle.title}
                                </dt>
                                <dd className="mt-2 leading-relaxed text-foreground/80">{principle.text}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section aria-labelledby="antes-de-comprar" className="rounded-sm bg-teal-950 p-6 text-white md:p-8">
                    <h2 id="antes-de-comprar" className={cn(eyebrow, "text-lime-400")}>
                        <span aria-hidden className="h-px w-10 bg-lime-400" />
                        Antes de comprar o alquilar
                    </h2>

                    <ul className="mt-5 list-disc space-y-2 pl-5 text-white/85 marker:text-lime-400">
                        {TIPS.map((tip) => (
                            <li key={tip}>{tip}</li>
                        ))}
                    </ul>

                    <p className="mt-6 text-sm text-white/65">
                        {LEGAL.brand} no verifica el estado, la titularidad ni la compatibilidad de las máquinas y los
                        repuestos: la responsabilidad de cada operación es de las partes. Más detalles en los{" "}
                        <Link href="/terminos" className="text-lime-400 underline underline-offset-4 hover:text-lime-300">
                            términos y condiciones
                        </Link>
                        .
                    </p>
                </section>

                {TEAM.length > 0 && (
                    <section aria-labelledby="equipo">
                        <h2 id="equipo" className={cn(eyebrow, "text-muted-foreground")}>
                            <span aria-hidden className="h-px w-10 bg-lime-500" />
                            El equipo
                        </h2>

                        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                            {TEAM.map((person) => (
                                <li key={person.name} className="rounded-sm border border-teal-900/15 bg-card p-5">
                                    <p className="font-semibold text-teal-950">{person.name}</p>
                                    <p className="text-sm text-muted-foreground">{person.role}</p>
                                    <p className="mt-3 text-sm text-foreground/80">{person.bio}</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section
                    aria-labelledby="contacto"
                    className="grid gap-8 border-t border-teal-900/10 pt-10 md:grid-cols-5 md:gap-12"
                >
                    <div className="md:col-span-2">
                        <h2 id="contacto" className="text-2xl font-semibold tracking-tight text-teal-950">
                            ¿Dudas o sugerencias?
                        </h2>
                        <p className="mt-3 text-foreground/80">
                            Escribinos y te respondemos por email. No hace falta tener una cuenta. También podés
                            reportar una publicación desde acá.
                        </p>
                        <p className="mt-4 text-sm text-foreground/70">
                            O directamente a{" "}
                            <a
                                href={`mailto:${LEGAL.contactEmail}`}
                                className="font-medium text-teal-900 underline underline-offset-4 hover:text-teal-700"
                            >
                                {LEGAL.contactEmail}
                            </a>
                            .
                        </p>
                    </div>

                    <div className="md:col-span-3">
                        <ContactUsForm />
                    </div>
                    
                </section>
            </div>
        </div>
    )
}