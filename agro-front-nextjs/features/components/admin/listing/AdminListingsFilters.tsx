"use client"

import { useEffect, useState } from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { adminListingsNuqs, STATUS_VALUES } from "@/features/Nuqs/admin/admin-listings-nuqs"
import { LISTING_STATUS_LABEL } from "@/lib/interfaces/admin/admin-listing.interface"

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function AdminListingsFilters() {
    const [filters, setFilters] = useQueryStates(adminListingsNuqs, { shallow: false })
    const [q, setQ] = useState(filters.q)

    useEffect(() => setQ(filters.q), [filters.q])

    const hasFilters =
        filters.q !== "" || filters.status.length > 0 || !!filters.operation || !!filters.featured || !!filters.seller

    function toggleStatus(status: (typeof STATUS_VALUES)[number]) {
        const next = filters.status.includes(status)
            ? filters.status.filter((s) => s !== status)
            : [...filters.status, status]
        setFilters({ status: next.length ? next : null, page: null })
    }

    return (
        <div className="space-y-3 rounded-sm border bg-white p-4">
            <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                    e.preventDefault()
                    setFilters({ q: q.trim() || null, page: null })
                }}
            >
                <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Buscar por título, vendedor o email"
                    className={`${field} min-w-64 flex-1`}
                    maxLength={80}
                />
                <Button type="submit" className="rounded-sm">Buscar</Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                {STATUS_VALUES.map((status) => {
                    const active = filters.status.includes(status)
                    return (
                        <Button
                            key={status}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            aria-pressed={active}
                            className="rounded-sm"
                            onClick={() => toggleStatus(status)}
                        >
                            {LISTING_STATUS_LABEL[status]}
                        </Button>
                    )
                })}

                <select
                    aria-label="Operación"
                    className={field}
                    value={filters.operation ?? ""}
                    onChange={(e) => setFilters({ operation: (e.target.value || null) as "SALE" | "RENT" | null, page: null })}
                >
                    <option value="">Venta y alquiler</option>
                    <option value="SALE">Venta</option>
                    <option value="RENT">Alquiler</option>
                </select>

                <select
                    aria-label="Destacadas"
                    className={field}
                    value={filters.featured ?? ""}
                    onChange={(e) => setFilters({ featured: (e.target.value || null) as "yes" | "no" | null, page: null })}
                >
                    <option value="">Destacadas: todas</option>
                    <option value="yes">Solo destacadas</option>
                    <option value="no">No destacadas</option>
                </select>

                <select
                    aria-label="Orden"
                    className={field}
                    value={filters.sort}
                    onChange={(e) => setFilters({ sort: e.target.value as typeof filters.sort, page: null })}
                >
                    <option value="newest">Más nuevas</option>
                    <option value="oldest">Más antiguas</option>
                    <option value="price_asc">Precio: menor a mayor</option>
                    <option value="price_desc">Precio: mayor a menor</option>
                </select>

                {filters.seller && (
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="rounded-sm"
                        onClick={() => setFilters({ seller: null, page: null })}
                    >
                        Filtrando por un vendedor ✕
                    </Button>
                )}

                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-sm"
                        onClick={() =>
                            setFilters({ q: null, status: null, operation: null, featured: null, seller: null, sort: null, page: null })
                        }
                    >
                        Limpiar
                    </Button>
                )}
            </div>
        </div>
    )
}