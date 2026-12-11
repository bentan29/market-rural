"use client"

import { useState } from "react"
import { useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { adminInquiriesParsers, INQUIRY_FILTERS } from "@/features/Nuqs/admin/admin-inquiries-nuqs"

const FILTER_LABEL: Record<(typeof INQUIRY_FILTERS)[number], string> = {
    all: "Todas",
    unread: "No leídas",
    failed: "Con error de envío",
}

const field =
    "h-10 rounded-sm border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function AdminInquiriesFilters() {
    const [params, setParams] = useQueryStates(adminInquiriesParsers, { shallow: false })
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
                    placeholder="Buscar por nombre, email, mensaje o publicación"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <select
                    className={field}
                    value={params.filter}
                    onChange={(e) =>
                        setParams({ filter: e.target.value as (typeof INQUIRY_FILTERS)[number], page: 1 })
                    }
                >
                    {INQUIRY_FILTERS.map((value) => (
                        <option key={value} value={value}>{FILTER_LABEL[value]}</option>
                    ))}
                </select>
                <Button type="submit" className="rounded-sm">Buscar</Button>
            </form>

            {(params.listingId || params.sellerId) && (
                <div className="flex flex-wrap gap-2 text-sm">
                    {params.listingId && (
                        <button
                            type="button"
                            className="rounded-sm border bg-white px-2.5 py-1 hover:bg-muted"
                            onClick={() => setParams({ listingId: null, page: 1 })}
                        >
                            Solo una publicación ✕
                        </button>
                    )}
                    {params.sellerId && (
                        <button
                            type="button"
                            className="rounded-sm border bg-white px-2.5 py-1 hover:bg-muted"
                            onClick={() => setParams({ sellerId: null, page: 1 })}
                        >
                            Solo un vendedor ✕
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}