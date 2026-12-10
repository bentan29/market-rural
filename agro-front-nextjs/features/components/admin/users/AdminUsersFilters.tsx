"use client"

import { useEffect, useState } from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { ADMIN_ROLES, adminUsersNuqs } from "@/features/Nuqs/admin/admin-users-nuqs"

const ROLE_LABEL = { USER: "Usuarios", SELLER: "Vendedores", ADMIN: "Admins" } as const

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function AdminUsersFilters() {
    const [filters, setFilters] = useQueryStates(adminUsersNuqs, { shallow: false })
    const [q, setQ] = useState(filters.q)

    useEffect(() => setQ(filters.q), [filters.q])

    const hasFilters =
        filters.q !== "" || filters.role.length > 0 || !!filters.status || !!filters.verified

    function toggleRole(role: (typeof ADMIN_ROLES)[number]) {
        const next = filters.role.includes(role)
            ? filters.role.filter((r) => r !== role)
            : [...filters.role, role]
        setFilters({ role: next.length ? next : null, page: null })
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
                    placeholder="Buscar por email, nombre o vendedor"
                    className={`${field} min-w-64 flex-1`}
                    maxLength={80}
                />
                <Button type="submit" className="rounded-sm">Buscar</Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                {ADMIN_ROLES.map((role) => {
                    const active = filters.role.includes(role)
                    return (
                        <Button
                            key={role}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            aria-pressed={active}
                            className="rounded-sm"
                            onClick={() => toggleRole(role)}
                        >
                            {ROLE_LABEL[role]}
                        </Button>
                    )
                })}

                <select
                    aria-label="Estado"
                    className={field}
                    value={filters.status ?? ""}
                    onChange={(e) => setFilters({ status: (e.target.value || null) as "active" | "blocked" | null, page: null })}
                >
                    <option value="">Todos los estados</option>
                    <option value="active">Activos</option>
                    <option value="blocked">Bloqueados</option>
                </select>

                <select
                    aria-label="Email"
                    className={field}
                    value={filters.verified ?? ""}
                    onChange={(e) => setFilters({ verified: (e.target.value || null) as "verified" | "unverified" | null, page: null })}
                >
                    <option value="">Email: todos</option>
                    <option value="verified">Verificados</option>
                    <option value="unverified">Sin verificar</option>
                </select>

                <select
                    aria-label="Orden"
                    className={field}
                    value={filters.sort}
                    onChange={(e) => setFilters({ sort: e.target.value as "newest" | "oldest", page: null })}
                >
                    <option value="newest">Más nuevos</option>
                    <option value="oldest">Más antiguos</option>
                </select>

                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-sm"
                        onClick={() =>
                            setFilters({ q: null, role: null, status: null, verified: null, sort: null, page: null })
                        }
                    >
                        Limpiar
                    </Button>
                )}
            </div>
        </div>
    )
}