"use client"

import Form from "next/form"
import Link from "next/link"
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { MACHINE_GROUPS, type MachineItem, type MachineType } from "@/features/constants/products/type-machine.constant"
import { catalogParsers } from "@/features/Nuqs/catalog/catalog-search-params"
import { cn } from "@/lib/utils"

//- Nombre del parámetro de tipo. Si no existe en los parsers del catálogo, no compila
const TYPE_PARAM = "type" satisfies keyof typeof catalogParsers

//- false: se ofrecen todos los tipos del catálogo. true: solo los que tienen publicaciones hoy
const ONLY_WITH_STOCK = false

//- false: el texto de ejemplo queda fijo, sin escribirse solo
const ANIMATED_PLACEHOLDER = true

//- Tipos del texto de ejemplo. `satisfies` comprueba que cada uno exista en MACHINE_GROUPS
const EXAMPLE_TYPES = [
    "tractor",
    "combine_harvester",
    "sprayer",
    "planter",
    "excavator",
    "loader",
] as const satisfies readonly MachineType[]

type MachineGroup = { readonly label: string; readonly items: readonly MachineItem[] }

//- Una sola lista con tipo común: evita la unión de tuplas que rompe flatMap
const GROUPS: readonly MachineGroup[] = MACHINE_GROUPS

//- "Pulverizadora" y "pulverizadora" encuentran lo mismo, con o sin tildes
const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

type Option = { value: string; label: string; group: string; search: string; groupSearch: string }

//- "Otra maquinaria" es un comodín, no un tipo que alguien elija
const OPTIONS: readonly Option[] = GROUPS.flatMap((group) =>
    group.items
        .filter((item) => item.value !== "other")
        .map((item) => ({
            value: item.value,
            label: item.label,
            group: group.label,
            search: normalize(item.label),
            groupSearch: normalize(group.label),
        })),
)

const LABEL_BY_VALUE = new Map(OPTIONS.map((option) => [option.value, option.label]))

const EXAMPLES = EXAMPLE_TYPES.map((value) => `Buscá ${(LABEL_BY_VALUE.get(value) ?? "").toLowerCase()}`)

//- Primero los que empiezan una palabra con lo escrito, después los que lo contienen, y al final los de un grupo que coincide
function rankOptions(options: readonly Option[], query: string): Option[] {
    const q = normalize(query.trim())

    const wordStart: Option[] = []
    const contains: Option[] = []
    const byGroup: Option[] = []

    for (const option of options) {
        if (` ${option.search}`.includes(` ${q}`)) wordStart.push(option)
        else if (option.search.includes(q)) contains.push(option)
        else if (option.groupSearch.includes(q)) byGroup.push(option)
    }

    return [...wordStart, ...contains, ...byGroup]
}

type Section = { label: string | null; options: Option[] }

//- Sin escribir: agrupado como en el catálogo. Escribiendo: una sola lista por relevancia
function buildSections(options: readonly Option[], query: string): Section[] {
    if (query.trim()) {
        const ranked = rankOptions(options, query)
        return ranked.length > 0 ? [{ label: null, options: ranked }] : []
    }

    return GROUPS.map((group) => ({
        label: group.label,
        options: options.filter((option) => option.group === group.label),
    })).filter((section) => section.options.length > 0)
}

//- Cantidades por tipo: null = cargando, "error" = el servidor no respondió
type Counts = Record<string, number> | "error" | null

//- Resalta lo que la persona escribió dentro de cada opción
function Highlight({ label, query }: { label: string; query: string }) {
    const q = normalize(query.trim())
    const index = q ? normalize(label).indexOf(q) : -1
    if (index < 0) return <>{label}</>

    return (
        <>
            {label.slice(0, index)}
            <strong className="font-semibold">{label.slice(index, index + q.length)}</strong>
            {label.slice(index + q.length)}
        </>
    )
}

function Chevron({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            <path d="m6 9 6 6 6-6" />
        </svg>
    )
}

//- El texto de ejemplo "se escribe y se borra solo" mientras el campo está vacío y sin foco
function useTypedPlaceholder(words: readonly string[], active: boolean) {
    const [text, setText] = useState<string>(words[0] ?? "")

    useEffect(() => {
        //- Siempre se vuelve a la palabra completa: al hacer foco no queda una palabra a medio escribir
        setText(words[0] ?? "")

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (!ANIMATED_PLACEHOLDER || reduced || !active || words.length < 2) return

        //- Arranca desde la primera palabra completa (la que ya se ve), borrándola: no hay saltos
        let word = 0
        let chars = words[0].length
        let deleting = true
        let timer: ReturnType<typeof setTimeout>

        const tick = () => {
            const current = words[word]
            chars += deleting ? -1 : 1
            setText(current.slice(0, chars))

            let delay = deleting ? 35 : 75
            if (!deleting && chars === current.length) {
                deleting = true
                delay = 1400 // la palabra completa se queda un momento a la vista
            } else if (deleting && chars === 0) {
                deleting = false
                word = (word + 1) % words.length
                delay = 350
            }
            timer = setTimeout(tick, delay)
        }

        timer = setTimeout(tick, 1600)
        return () => clearTimeout(timer)
    }, [words, active])

    return text
}

//- Posición de la lista: fija en pantalla, pegada debajo del buscador.
//- Se dibuja en <body> (portal), así ningún contenedor con overflow o z-index puede cortarla ni taparla
function useDropdownPosition(anchorRef: React.RefObject<HTMLElement | null>, enabled: boolean) {
    const [style, setStyle] = useState<React.CSSProperties | null>(null)

    useLayoutEffect(() => {
        if (!enabled) return

        const update = () => {
            const element = anchorRef.current
            if (!element) return

            const rect = element.getBoundingClientRect()
            const top = rect.bottom + 8

            setStyle({
                position: "fixed",
                top,
                left: rect.left,
                width: rect.width,
                //- Nunca más alta que el espacio que queda hasta el borde de la pantalla
                maxHeight: Math.max(160, Math.min(384, window.innerHeight - top - 16)),
            })
        }

        update()
        window.addEventListener("resize", update)
        window.addEventListener("scroll", update, true)

        return () => {
            window.removeEventListener("resize", update)
            window.removeEventListener("scroll", update, true)
        }
    }, [anchorRef, enabled])

    return enabled ? style : null
}

export function HeroSearch() {
    const id = useId()
    const inputId = `${id}-input`
    const listId = `${id}-list`
    const optionId = (index: number) => `${id}-option-${index}`
    const inputRef = useRef<HTMLInputElement>(null)
    const barRef = useRef<HTMLDivElement>(null)
    const byKeyboard = useRef(false)

    const [value, setValue] = useState("")
    const [selected, setSelected] = useState<Option | null>(null)
    const [focused, setFocused] = useState(false)
    const [open, setOpen] = useState(false)
    const [active, setActive] = useState(-1)
    const [counts, setCounts] = useState<Counts>(null)

    //- Cuántas publicaciones visibles hay de cada tipo (una sola vez, al cargar). Solo decora: no decide qué se ofrece
    useEffect(() => {
        const controller = new AbortController()

        fetch("/api/listings/type-counts", { signal: controller.signal })
            .then((res) => (res.ok ? (res.json() as Promise<Record<string, number>>) : Promise.reject(new Error(String(res.status)))))
            .then(setCounts)
            .catch((error: unknown) => {
                if (error instanceof DOMException && error.name === "AbortError") return
                setCounts("error")
            })

        return () => controller.abort()
    }, [])

    const countOf = (option: Option) => (counts !== null && counts !== "error" ? (counts[option.value] ?? 0) : null)

    //- Con ONLY_WITH_STOCK y las cantidades cargadas, solo los tipos que tienen publicaciones
    const offered = useMemo(() => {
        if (!ONLY_WITH_STOCK || counts === null || counts === "error") return OPTIONS
        return OPTIONS.filter((option) => (counts[option.value] ?? 0) > 0)
    }, [counts])

    //- Con algo elegido, al volver a abrir la lista se muestran todas las opciones (no solo la elegida)
    const filterText = selected ? "" : value
    const sections = useMemo(() => buildSections(offered, filterText), [offered, filterText])
    const flat = useMemo(() => sections.flatMap((section) => section.options), [sections])
    const grouped = sections.length > 0 && sections[0].label !== null

    const activeIndex = active < flat.length ? active : -1
    const showList = open && flat.length > 0
    const showEmpty = open && flat.length === 0
    const query = value.trim()

    const placeholder = useTypedPlaceholder(EXAMPLES, !focused && value === "")

    const panelStyle = useDropdownPosition(barRef, showList || showEmpty)

    //- Con el teclado, la opción resaltada se desplaza a la vista (la lista es larga)
    useEffect(() => {
        if (!byKeyboard.current || activeIndex < 0) return
        byKeyboard.current = false
        document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeIndex])

    function select(option: Option) {
        setSelected(option)
        setValue(option.label)
        setOpen(false)
        setActive(-1)
    }

    function clear() {
        setSelected(null)
        setValue("")
        setActive(-1)
        setOpen(true)
        inputRef.current?.focus()
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (flat.length === 0) return
            event.preventDefault()
            byKeyboard.current = true
            setOpen(true)
            setActive((current) => {
                const from = current < flat.length ? current : -1
                return event.key === "ArrowDown" ? (from + 1) % flat.length : from <= 0 ? flat.length - 1 : from - 1
            })
            return
        }

        if (event.key === "Enter") {
            //- Elige la opción resaltada, o la única que coincide con lo escrito
            const pick = showList
                ? activeIndex >= 0
                    ? flat[activeIndex]
                    : !selected && query && flat.length === 1
                        ? flat[0]
                        : undefined
                : undefined

            if (pick) {
                event.preventDefault()
                select(pick)
                return
            }

            //- Sin nada elegido no se busca: se muestra la lista. Con algo elegido, Enter envía el formulario
            if (!selected) {
                event.preventDefault()
                setOpen(true)
            }
            return
        }

        if (event.key === "Escape" && open) {
            event.preventDefault()
            setOpen(false)
            setActive(-1)
        }
    }

    //- Índice de cada opción dentro de la lista completa (para el teclado y los ids)
    let counter = -1

    return (
        //- GET a /maquinarias?type=...: el catálogo lee ese parámetro con nuqs
        <Form
            action="/maquinarias"
            role="search"
            onSubmit={(event) => {
                //- Sin una opción elegida no se busca: se muestra la lista
                if (!selected) {
                    event.preventDefault()
                    setOpen(true)
                    inputRef.current?.focus()
                    return
                }
                setOpen(false)
            }}
            className="relative w-full min-w-0 max-w-xl"
        >
            <label htmlFor={inputId} className="sr-only">
                Tipo de máquina
            </label>

            {/* El campo visible no se envía: solo viaja el tipo elegido */}
            {selected && <input type="hidden" name={TYPE_PARAM} value={selected.value} />}

            <div
                ref={barRef}
                className="flex h-14 w-full min-w-0 items-center gap-1.5 rounded-sm bg-white p-1.5 sm:gap-2 shadow-xl shadow-black/30 focus-within:ring-2 focus-within:ring-lime-400"
            >
                <HugeiconsIcon icon={Search01Icon} size={20} className="ml-2 shrink-0 text-teal-900/50 sm:ml-3" />

                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    maxLength={40}
                    autoComplete="off"
                    spellCheck={false}
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => {
                        setValue(event.target.value)
                        setSelected(null) // al escribir, la elección anterior ya no vale
                        setOpen(true)
                        setActive(-1)
                    }}
                    onFocus={(event) => {
                        setFocused(true)
                        setOpen(true)
                        if (selected) event.currentTarget.select() // así, escribir reemplaza la elección
                    }}
                    onBlur={() => {
                        setFocused(false)
                        setOpen(false)
                        setActive(-1)
                    }}
                    onKeyDown={onKeyDown}
                    role="combobox"
                    aria-expanded={showList}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
                    //- w-0: sin esto el input aporta su ancho intrínseco (~20 caracteres) al min-content y empuja al contenedor
                    className="w-0 min-w-0 flex-1 truncate bg-transparent text-base text-teal-950 outline-none placeholder:text-teal-950/45"
                />

                {value ? (
                    <button
                        type="button"
                        aria-label="Borrar selección"
                        onClick={clear}
                        className="flex size-8 shrink-0 items-center justify-center rounded-xs text-teal-950/50 outline-none hover:bg-teal-950/5 hover:text-teal-950 focus-visible:ring-2 focus-visible:ring-teal-950"
                    >
                        <HugeiconsIcon icon={Cancel01Icon} size={16} />
                    </button>
                ) : (
                    <Chevron className="mr-1 hidden size-5 shrink-0 text-teal-950/40 min-[400px]:block" />
                )}

                <button
                    type="submit"
                    className="h-full shrink-0 rounded-xs bg-brand px-4 text-sm sm:px-5 font-semibold text-brand-foreground outline-none hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-teal-950"
                >
                    Buscar
                </button>
            </div>

            {/* Las listas se dibujan en <body>: nada del layout las corta ni las tapa */}
            {panelStyle &&
                createPortal(
                    <>
                        {showEmpty && (
                            //- preventDefault: el campo no pierde el foco y el enlace se puede tocar
                            <div
                                onMouseDown={(event) => event.preventDefault()}
                                style={panelStyle}
                                className="z-[1000] space-y-2 rounded-sm bg-white px-4 py-3 text-sm text-teal-950 shadow-2xl ring-1 ring-black/10"
                            >
                                <p>
                                    {query ? (
                                        <>
                                            No hay tipos de máquina para «<strong className="font-semibold">{query}</strong>».
                                        </>
                                    ) : (
                                        "Todavía no hay máquinas publicadas."
                                    )}
                                </p>
                                <Link href="/maquinarias" className="inline-block font-medium text-teal-900 underline underline-offset-4 hover:text-teal-700">
                                    Buscar por marca o modelo en el catálogo →
                                </Link>
                            </div>
                        )}

                        {showList && (
                            <div
                                id={listId}
                                role="listbox"
                                aria-label="Tipos de máquina"
                                style={panelStyle}
                                className="z-[1000] overflow-auto rounded-sm bg-white pb-1 text-teal-950 shadow-2xl ring-1 ring-black/10"
                            >
                                {sections.map((section) => (
                                    <div key={section.label ?? "resultados"} role="group" aria-label={section.label ?? "Resultados"}>
                                        {section.label && (
                                            <p
                                                aria-hidden
                                                className="sticky top-0 z-10 bg-white px-4 pt-3 pb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-teal-950/45"
                                            >
                                                {section.label}
                                            </p>
                                        )}

                                        {section.options.map((option) => {
                                            counter += 1
                                            const index = counter
                                            const count = countOf(option)
                                            const right =
                                                count !== null && count > 0
                                                    ? `${count} ${count === 1 ? "publicada" : "publicadas"}`
                                                    : grouped
                                                        ? ""
                                                        : option.group

                                            return (
                                                <div
                                                    key={option.value}
                                                    id={optionId(index)}
                                                    role="option"
                                                    aria-selected={activeIndex === index}
                                                    //- preventDefault: el campo no pierde el foco al tocar una opción
                                                    onMouseDown={(event) => event.preventDefault()}
                                                    onClick={() => select(option)}
                                                    onMouseEnter={() => {
                                                        byKeyboard.current = false
                                                        setActive(index)
                                                    }}
                                                    className={cn(
                                                        "flex cursor-pointer items-center justify-between gap-4 px-4 py-2 text-sm",
                                                        activeIndex === index && "bg-teal-50",
                                                        selected?.value === option.value && "font-semibold",
                                                    )}
                                                >
                                                    <span>
                                                        <Highlight label={option.label} query={filterText} />
                                                    </span>
                                                    {right && <span className="shrink-0 text-xs text-teal-950/50">{right}</span>}
                                                </div>
                                            )
                                        })}
                                    </div>
                                ))}
                            </div>
                        )}
                    </>,
                    document.body,
                )}

            {/* Avisa a los lectores de pantalla qué pasa con lo escrito */}
            <div role="status" className="sr-only">
                {showEmpty ? "Sin coincidencias" : showList ? `${flat.length} tipos de máquina` : ""}
            </div>
        </Form>
    )
}