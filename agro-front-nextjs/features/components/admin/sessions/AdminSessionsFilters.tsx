"use client"

import { useState } from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { adminSessionsParsers } from "@/features/Nuqs/admin/admin-sessions-nuqs"

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function AdminSessionsFilters() {
    const [params, setParams] = useQueryStates(adminSessionsParsers, { shallow: false })
    const [text, setText] = useState(params.q)

    return (
        <div className="space-y-3">
            <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                    e.preventDefault()
                    setParams({ q: text.trim(), page: 1 })
                }}
            >
                <input
                    className={`${field} min-w-64 flex-1`}
                    placeholder="Buscar por nombre o email del usuario"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <Button type="submit" className="rounded-sm">Buscar</Button>
            </form>

            {params.userId && (
                <button
                    type="button"
                    className="rounded-sm border bg-white px-2.5 py-1 text-sm hover:bg-muted"
                    onClick={() => setParams({ userId: null, page: 1 })}
                >
                    Solo un usuario ✕
                </button>
            )}
        </div>
    )
}