"use client"

import { parseAsInteger, useQueryState } from "nuqs"
import { Button } from "@/components/ui/button"

type Props = { total: number; limit: number }

//- Paginación compartida: lee y escribe ?page= en la URL
export function AdminPager({ total, limit }: Props) {
    const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1).withOptions({ shallow: false }))
    const totalPages = Math.max(1, Math.ceil(total / limit))

    return (
        <div className="flex items-center justify-between gap-3 pt-2 text-sm">
            <p className="text-muted-foreground">
                {total} {total === 1 ? "resultado" : "resultados"} · página {Math.min(page, totalPages)} de {totalPages}
            </p>
            <div className="flex gap-2">
                <Button variant="outline" className="rounded-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Anterior
                </Button>
                <Button variant="outline" className="rounded-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                    Siguiente
                </Button>
            </div>
        </div>
    )
}