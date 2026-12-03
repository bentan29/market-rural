import { LEGAL, LEGAL_PENDING } from "@/features/constants/site/legal"
import { LegalSection } from "@/lib/types/legal"
import Link from "next/link"
import { Fragment } from "react"
const linkClass = "font-medium text-teal-900 underline underline-offset-4 hover:text-teal-700"

const TOKEN = /(\{email\}|\{terminos\}|\{privacidad\}|\{urcdp\}|`[^`]+`)/

//- Convierte los atajos del texto en enlaces o código
function Rich({ text }: { text: string }) {
    return (
        <>
            {text.split(TOKEN).map((part, index) => {
                if (part === "{email}") {
                    return <a key={index} href={`mailto:${LEGAL.contactEmail}`} className={linkClass}>{LEGAL.contactEmail}</a>
                }
                if (part === "{terminos}") {
                    return <Link key={index} href="/terminos" className={linkClass}>Términos y condiciones</Link>
                }
                if (part === "{privacidad}") {
                    return <Link key={index} href="/privacidad" className={linkClass}>Política de privacidad</Link>
                }
                if (part === "{urcdp}") {
                    return (
                        <a
                            key={index}
                            href="https://www.gub.uy/unidad-reguladora-control-datos-personales/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={linkClass}
                        >
                            URCDP
                        </a>
                    )
                }
                if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
                    return (
                        <code key={index} className="rounded-xs bg-muted px-1 py-0.5 font-mono text-[0.85em]">
                            {part.slice(1, -1)}
                        </code>
                    )
                }
                return <Fragment key={index}>{part}</Fragment>
            })}
        </>
    )
}

//- "Qué es Corbench" -> "que-es-corbench": para los enlaces del índice
const anchor = (title: string) =>
    title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")

type Props = {
    title: string
    intro: string
    sections: readonly LegalSection[]
    related: { href: string; label: string }
}

export function LegalDocument({ title, intro, sections, related }: Props) {
    return (
        <div className="bg-background">
            <header className="bg-teal-950 text-white">
                <div className="mx-auto max-w-3xl px-6 py-14 md:px-8 md:py-20">
                    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-white/70">
                        <span aria-hidden className="h-px w-10 bg-lime-400" />
                        Legal
                    </p>
                    <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
                    <p className="mt-4 max-w-2xl text-white/75">{intro}</p>
                    <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-white/50">
                        Última actualización: {LEGAL.updatedAt}
                    </p>
                </div>
            </header>

            <div className="mx-auto max-w-3xl px-6 py-12 md:px-8 md:py-16">
                {LEGAL_PENDING && (
                    <div role="alert" className="mb-10 rounded-sm border border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-900">
                        Borrador: faltan completar los datos del titular en <code>features/constants/site/legal.ts</code>.
                    </div>
                )}

                <nav aria-label="Contenido" className="mb-12 rounded-sm border border-teal-900/15 bg-card p-5">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Contenido</p>
                    <ol className="list-decimal gap-x-8 pl-5 text-sm sm:columns-2">
                        {sections.map((section) => (
                            <li key={section.title} className="mb-1.5 break-inside-avoid">
                                <a href={`#${anchor(section.title)}`} className="text-teal-900 underline-offset-4 hover:underline">
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                {sections.map((section, index) => (
                    <section
                        key={section.title}
                        id={anchor(section.title)}
                        className="scroll-mt-24 border-t border-teal-900/10 py-8 first:border-t-0 first:pt-0"
                    >
                        <h2 className="text-xl font-semibold tracking-tight text-teal-950">
                            {index + 1}. {section.title}
                        </h2>

                        <div className="mt-4 space-y-4 leading-relaxed text-foreground/85">
                            {section.blocks.map((block, i) =>
                                block.type === "p" ? (
                                    <p key={i}>
                                        <Rich text={block.text} />
                                    </p>
                                ) : (
                                    <ul key={i} className="list-disc space-y-2 pl-5 marker:text-lime-600">
                                        {block.items.map((item) => (
                                            <li key={item}>
                                                <Rich text={item} />
                                            </li>
                                        ))}
                                    </ul>
                                ),
                            )}
                        </div>
                    </section>
                ))}

                <p className="mt-6 border-t border-teal-900/10 pt-8 text-sm text-muted-foreground">
                    Ver también:{" "}
                    <Link href={related.href} className={linkClass}>
                        {related.label}
                    </Link>
                </p>
            </div>
        </div>
    )
}