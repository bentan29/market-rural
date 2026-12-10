"use client"

import { useEffect, useState } from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { adminSubscriptionsNuqs, SUBSCRIPTION_STATUS_VALUES } from "@/features/Nuqs/admin/admin-subscriptions-nuqs"
import { SUBSCRIPTION_STATUS_LABEL } from "@/lib/interfaces/admin/admin-billing.interface"

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function AdminSubscriptionsFilters() {
    const [filters, setFilters] = useQueryStates(adminSubscriptionsNuqs, { shallow: false })
    const [q, setQ] = useState(filters.q)

    useEffect(() => setQ(filters.q), [filters.q])

    const hasFilters =
        filters.q !== "" || filters.status.length > 0 || !!filters.complimentary || !!filters.expiring

    function toggleStatus(status: (typeof SUBSCRIPTION_STATUS_VALUES)[number]) {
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
                    placeholder="Buscar por nombre o email del vendedor"
                    className={`${field} min-w-64 flex-1`}
                    maxLength={80}
                />
                <Button type="submit" className="rounded-sm">Buscar</Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                {SUBSCRIPTION_STATUS_VALUES.map((status) => {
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
                            {SUBSCRIPTION_STATUS_LABEL[status]}
                        </Button>
                    )
                })}

                <Button
                    type="button"
                    size="sm"
                    variant={filters.expiring ? "default" : "outline"}
                    aria-pressed={!!filters.expiring}
                    className="rounded-sm"
                    onClick={() => setFilters({ expiring: filters.expiring ? null : "yes", page: null })}
                >
                    Vencen en 7 días
                </Button>

                <select
                    aria-label="Cortesía"
                    className={field}
                    value={filters.complimentary ?? ""}
                    onChange={(e) => setFilters({ complimentary: (e.target.value || null) as "yes" | "no" | null, page: null })}
                >
                    <option value="">Cortesía: todas</option>
                    <option value="yes">Solo cortesía</option>
                    <option value="no">Pagas</option>
                </select>

                <select
                    aria-label="Orden"
                    className={field}
                    value={filters.sort}
                    onChange={(e) => setFilters({ sort: e.target.value as "newest" | "expires_asc", page: null })}
                >
                    <option value="newest">Más nuevas</option>
                    <option value="expires_asc">Vencen primero</option>
                </select>

                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-sm"
                        onClick={() => setFilters({ q: null, status: null, complimentary: null, expiring: null, sort: null, page: null })}
                    >
                        Limpiar
                    </Button>
                )}
            </div>
        </div>
    )
}