function Bar({ className = "" }: { className?: string }) {
    return <div aria-hidden className={`rounded-sm bg-muted ${className}`} />
}

//- Misma estructura que ListingCard: imagen, título, ficha de 3 datos, precio y vendedor
function ListingCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-stone-200 bg-white">
            <Bar className="aspect-4/3 w-full rounded-none" />

            <div className="space-y-4 p-4">
                <div className="space-y-2">
                    <div className="min-h-11 space-y-2">
                        <Bar className="h-4 w-full" />
                        <Bar className="h-4 w-2/3" />
                    </div>
                    <Bar className="h-3 w-1/2" />
                </div>

                <div className="grid grid-cols-3 gap-3 border-y border-stone-200 py-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                            <Bar className="size-4" />
                            <Bar className="h-2.5 w-8" />
                            <Bar className="h-3 w-12" />
                        </div>
                    ))}
                </div>

                <div className="flex items-end justify-between gap-2">
                    <div className="space-y-2">
                        <Bar className="h-2.5 w-20" />
                        <Bar className="h-6 w-28" />
                    </div>
                    <Bar className="h-9 w-28" />
                </div>
            </div>

            <div className="flex items-center gap-2.5 border-t border-stone-200 bg-stone-50/80 px-4 py-3">
                <Bar className="size-8 shrink-0" />
                <div className="space-y-1.5">
                    <Bar className="h-2.5 w-16" />
                    <Bar className="h-3 w-28" />
                </div>
            </div>
        </div>
    )
}

export function CatalogResultsSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div
            role="status"
            aria-busy="true"
            aria-label="Cargando publicaciones"
            className="mx-auto w-full animate-pulse pb-8"
        >
            <span className="sr-only">Cargando publicaciones…</span>

            {/* Contador y orden */}
            <div className="mb-4 flex items-center justify-between gap-3">
                <Bar className="h-4 w-32" />
                <Bar className="h-9 w-40" />
            </div>

            {/* Misma grilla que ListingsGrid */}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
                {Array.from({ length: count }).map((_, i) => (
                    <ListingCardSkeleton key={i} />
                ))}
            </div>
        </div>
    )
}