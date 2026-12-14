"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { DeleteRowIcon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, useSidebar } from "@/components/ui/sidebar"
import { CATALOG_CONDITIONS, CATALOG_OPERATIONS, } from "@/features/Nuqs/catalog/catalog-search-params"
import { useCatalogFilters } from "@/features/Nuqs/catalog/use-catalog-filters"
import { getSpecFieldsForTypes } from "@/features/constants/products/machine-specs.constant"
import { CountrySwitcher } from "./CountrySwitcher"
import { TypeFilter } from "./TypeFilter"
import { FilterChip, FilterSection, NumberField, toggle } from "./Filter-atoms"
import { Button } from "@/components/ui/button"

const OPERATION_LABEL = { SALE: "Venta", RENT: "Alquiler" } as const
const CONDITION_LABEL = { NEW: "Nueva", USED: "Usada" } as const
const YEAR_PRESETS = [2020, 2015, 2010] as const
const MAX_YEAR = new Date().getFullYear() + 1

//- Todos los precios están en dólares
const PRICE_PREFIX = "US$"

//- Búsqueda de texto: escribe en la URL 500 ms después de dejar de tipear
function SearchField({ value, onCommit }: { value: string; onCommit: (value: string) => void }) {

    const [text, setText] = useState(value)
    const sent = useRef(value)

    useEffect(() => {
        if (text === sent.current) return
        const id = setTimeout(() => {
            sent.current = text
            onCommit(text)
        }, 500)
        return () => clearTimeout(id)
    }, [text, onCommit])

    //- Si la URL cambia desde afuera (limpiar, atrás), el campo la sigue sin pisar lo que se está tipeando
    useEffect(() => {
        if (value !== sent.current) {
            sent.current = value
            setText(value)
        }
    }, [value])

    return (
        <label className="relative block">
            <HugeiconsIcon
                icon={Search01Icon}
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={80}
                placeholder="Marca, modelo o palabra clave"
                aria-label="Buscar en el catálogo"
                className="h-11 w-full rounded-sm border border-white/15 bg-black/20 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
            />
        </label>
    )
}

export function CatalogFilters() {

    const { isMobile, setOpenMobile } = useSidebar()
    const [isPending, startTransition] = useTransition()
    const [f, setF] = useCatalogFilters(startTransition)

    const commitSearch = useCallback((q: string) => setF({ q, page: 1 }), [setF])

    //- Datos extra de los tipos de máquina elegidos (horas de trilla, kilometraje, ancho...)
    const specFields = getSpecFieldsForTypes(f.type)

    //- "key:op:valor" → valor. Cada filtro guarda una sola entrada por clave y operación
    const getSpec = (key: string, op: "min" | "max" | "eq") => {
        const prefix = `${key}:${op}:`
        const item = f.spec.find((entry) => entry.startsWith(prefix))
        return item ? item.slice(prefix.length) : null
    }

    const setSpec = (key: string, op: "min" | "max" | "eq", value: string | null) => {
        const prefix = `${key}:${op}:`
        const rest = f.spec.filter((entry) => !entry.startsWith(prefix))
        setF({ spec: value === null || value === "" ? rest : [...rest, `${prefix}${value}`], page: 1 })
    }

    const specNumber = (key: string, op: "min" | "max") => {
        const value = getSpec(key, op)
        return value === null ? null : Number(value)
    }

    //- Al cambiar de tipo, se quitan los filtros de datos extra que ya no corresponden
    const changeType = (type: string[]) => {
        const allowed = new Set<string>(getSpecFieldsForTypes(type).map(({ key }) => key))
        setF({
            type,
            spec: f.spec.filter((entry) => allowed.has(entry.split(":")[0])),
            page: 1,
        })
    }

    const activeCount =
        (f.q ? 1 : 0) +
        f.operation.length +
        f.type.length +
        f.condition.length +
        (f.yearFrom !== null || f.yearTo !== null ? 1 : 0) +
        (f.minPrice !== null || f.maxPrice !== null ? 1 : 0) +
        (f.maxHours !== null ? 1 : 0) +
        (f.minHorsepower !== null || f.maxHorsepower !== null ? 1 : 0) +
        f.spec.length

    //- Limpia todo menos el orden elegido
    const reset = () =>
        setF({
            q: "",
            operation: [],
            type: [],
            condition: [],
            yearFrom: null,
            yearTo: null,
            minPrice: null,
            maxPrice: null,
            maxHours: null,
            minHorsepower: null,
            maxHorsepower: null,
            spec: [],
            page: 1,
        })

    return (
        <Sidebar
            position="sticky"
            collapsible="offcanvas"
            className="top-(--header-height) bottom-(--footer-overlap,0px) h-auto!"
        >
            <SidebarHeader
                className="flex flex-row items-center justify-between gap-2 border-b border-white/10 bg-[#081D18]/95 px-5 py-3"
                aria-busy={isPending}
            >
                <p
                    className="flex w-fit items-center gap-2 text-xs text-white/55"
                    aria-live="polite"
                >
                    {isPending ? (
                        <>
                            <span className="size-1.5 animate-pulse rounded-full bg-lime-400" />
                            Actualizando resultados…
                        </>
                    ) : activeCount > 0 ? (
                        `${activeCount} ${activeCount === 1 ? "filtro activo" : "filtros activos"}`
                    ) : (
                        "Sin filtros activos"
                    )}
                </p>

                {activeCount > 0 && (
                    <button
                        type="button"
                        onClick={reset}
                        className="shrink-0 text-xs font-medium text-white/60 underline-offset-4 outline-none hover:text-white hover:underline focus-visible:text-lime-300"
                    >
                        Limpiar
                    </button>
                )}
            </SidebarHeader>

            <SidebarContent className="gap-0 bg-teal-900">

                <div className="flex flex-col gap-4 p-3">

                    <SearchField
                        value={f.q}
                        onCommit={commitSearch}
                    />

                    <CountrySwitcher />
                </div>

                <FilterSection index={1} title="Operación" count={f.operation.length} defaultOpen={!isMobile}>
                    <div className="grid grid-cols-2 gap-2">
                        {CATALOG_OPERATIONS.map((operation) => (
                            <FilterChip
                                key={operation}
                                active={f.operation.includes(operation)}
                                onClick={() => setF({ operation: toggle(f.operation, operation), page: 1 })}
                                className="h-10 justify-center text-sm"
                            >
                                {OPERATION_LABEL[operation]}
                            </FilterChip>
                        ))}
                    </div>
                </FilterSection>

                <FilterSection index={2} title="Tipo de máquina" count={f.type.length} defaultOpen={!isMobile}>
                    <TypeFilter selected={f.type} onChange={changeType} />
                </FilterSection>

                {/* Solo aparece si los tipos elegidos tienen datos propios */}
                {specFields.length > 0 && (
                    <FilterSection index={3} title="Datos de la máquina" count={f.spec.length} defaultOpen>
                        <div className="space-y-4">
                            {specFields.map(({ key, field }) => (
                                <div key={key} className="space-y-2">
                                    <p className="text-xs font-medium text-white/70">{field.label}</p>

                                    {(field.kind === "int" || field.kind === "decimal") && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <NumberField
                                                label="Mínimo"
                                                value={specNumber(key, "min")}
                                                onCommit={(value) => setSpec(key, "min", value === null ? null : String(value))}
                                                placeholder="0"
                                                suffix={field.unit || undefined}
                                                min={0}
                                                max={field.max}
                                            />
                                            <NumberField
                                                label="Máximo"
                                                value={specNumber(key, "max")}
                                                onCommit={(value) => setSpec(key, "max", value === null ? null : String(value))}
                                                placeholder="Sin tope"
                                                suffix={field.unit || undefined}
                                                min={0}
                                                max={field.max}
                                            />
                                        </div>
                                    )}

                                    {field.kind === "select" && (
                                        <div className="flex flex-wrap gap-2">
                                            {field.options.map((option) => {
                                                const active = getSpec(key, "eq") === option.value

                                                return (
                                                    <FilterChip
                                                        key={option.value}
                                                        active={active}
                                                        onClick={() => setSpec(key, "eq", active ? null : option.value)}
                                                    >
                                                        {option.label}
                                                    </FilterChip>
                                                )
                                            })}
                                        </div>
                                    )}

                                    {field.kind === "boolean" && (
                                        <FilterChip
                                            active={getSpec(key, "eq") === "true"}
                                            onClick={() => setSpec(key, "eq", getSpec(key, "eq") === "true" ? null : "true")}
                                        >
                                            Con {field.label.toLowerCase()}
                                        </FilterChip>
                                    )}
                                </div>
                            ))}
                        </div>
                    </FilterSection>
                )}

                <FilterSection index={4} title="Condición" count={f.condition.length}>
                    <div className="grid grid-cols-2 gap-2">
                        {CATALOG_CONDITIONS.map((condition) => (
                            <FilterChip
                                key={condition}
                                active={f.condition.includes(condition)}
                                onClick={() => setF({ condition: toggle(f.condition, condition), page: 1 })}
                                className="h-10 justify-center text-sm"
                            >
                                {CONDITION_LABEL[condition]}
                            </FilterChip>
                        ))}
                    </div>
                </FilterSection>

                <FilterSection index={5} title="Año" count={f.yearFrom !== null || f.yearTo !== null ? 1 : 0}>
                    <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                            {YEAR_PRESETS.map((year) => {
                                const active = f.yearFrom === year && f.yearTo === null

                                return (
                                    <FilterChip
                                        key={year}
                                        active={active}
                                        onClick={() => setF({ yearFrom: active ? null : year, yearTo: null, page: 1 })}
                                    >
                                        {year}+
                                    </FilterChip>
                                )
                            })}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <NumberField
                                label="Desde"
                                value={f.yearFrom}
                                onCommit={(yearFrom) => setF({ yearFrom, page: 1 })}
                                placeholder="2010"
                                min={1900}
                                max={MAX_YEAR}
                            />
                            <NumberField
                                label="Hasta"
                                value={f.yearTo}
                                onCommit={(yearTo) => setF({ yearTo, page: 1 })}
                                placeholder={String(MAX_YEAR)}
                                min={1900}
                                max={MAX_YEAR}
                            />
                        </div>
                    </div>
                </FilterSection>

                <FilterSection index={6} title="Precio (USD)" count={f.minPrice !== null || f.maxPrice !== null ? 1 : 0}>
                    <div className="space-y-3">

                        <div className="grid grid-cols-2 gap-2">
                            <NumberField
                                label="Mínimo"
                                value={f.minPrice}
                                onCommit={(minPrice) => setF({ minPrice, page: 1 })}
                                placeholder="0"
                                prefix={PRICE_PREFIX}
                                min={0}
                                max={9_999_999_999}
                            />
                            <NumberField
                                label="Máximo"
                                value={f.maxPrice}
                                onCommit={(maxPrice) => setF({ maxPrice, page: 1 })}
                                placeholder="Sin tope"
                                prefix={PRICE_PREFIX}
                                min={0}
                                max={9_999_999_999}
                            />
                        </div>
                    </div>
                </FilterSection>

                <FilterSection index={7} title="Horas de uso" count={f.maxHours !== null ? 1 : 0}>
                    <NumberField
                        label="Máximo"
                        value={f.maxHours}
                        onCommit={(maxHours) => setF({ maxHours, page: 1 })}
                        placeholder="Sin tope"
                        suffix="h"
                        min={0}
                        max={200_000}
                    />
                </FilterSection>

                <FilterSection
                    index={8}
                    title="Potencia"
                    count={f.minHorsepower !== null || f.maxHorsepower !== null ? 1 : 0}
                >
                    <div className="grid grid-cols-2 gap-2">
                        <NumberField
                            label="Mínima"
                            value={f.minHorsepower}
                            onCommit={(minHorsepower) => setF({ minHorsepower, page: 1 })}
                            placeholder="0"
                            suffix="HP"
                            min={1}
                            max={5_000}
                        />
                        <NumberField
                            label="Máxima"
                            value={f.maxHorsepower}
                            onCommit={(maxHorsepower) => setF({ maxHorsepower, page: 1 })}
                            placeholder="Sin tope"
                            suffix="HP"
                            min={1}
                            max={5_000}
                        />
                    </div>
                </FilterSection>
            </SidebarContent>

            {(activeCount > 0 || isMobile) && (
                <SidebarFooter className="gap-2 border-t border-white/10 p-4 bg-teal-950">
                    {isMobile && (
                        <button
                            type="button"
                            onClick={() => setOpenMobile(false)}
                            className="h-11 w-full rounded-sm bg-lime-400 text-sm font-semibold text-teal-950 outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            Ver resultados
                        </button>
                    )}

                    {activeCount > 0 && (
                        <Button
                            type="button"
                            onClick={reset}
                            className="flex bg-red-800/50 rounded-sm hover:bg-red-700/50 border border-white/50"
                        >
                            <HugeiconsIcon icon={DeleteRowIcon} />
                            Limpiar filtros
                        </Button>
                    )}
                </SidebarFooter>
            )}
        </Sidebar>
    )
}