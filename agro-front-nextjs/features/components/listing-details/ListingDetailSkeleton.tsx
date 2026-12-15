//- Misma estructura que el detalle real, para que al cargar no salte el layout
function Bar({ className = "" }: { className?: string }) {
    return <div aria-hidden className={`rounded-sm bg-muted ${className}`} />
}

export function ListingDetailSkeleton() {
    return (
        <div
            role="status"
            aria-busy="true"
            aria-label="Cargando publicación"
            className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 md:px-8"
        >
            <span className="sr-only">Cargando publicación…</span>

            {/* Ruta */}
            <Bar className="mb-6 h-4 w-56 max-w-full" />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">

                {/* Columna principal */}
                <div className="min-w-0 space-y-8">

                    {/* Galería */}
                    <div className="space-y-3">
                        <Bar className="aspect-4/3 w-full" />
                        <div className="flex gap-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Bar key={i} className="h-16 w-20 shrink-0 sm:h-20 sm:w-28" />
                            ))}
                        </div>
                    </div>

                    {/* Encabezado */}
                    <div className="space-y-3">
                        <Bar className="h-3 w-40" />
                        <div className="flex gap-2">
                            <Bar className="h-6 w-16" />
                            <Bar className="h-6 w-24" />
                        </div>
                        <Bar className="h-9 w-full max-w-xl md:h-11" />
                        <Bar className="h-9 w-2/3 max-w-md md:h-11" />
                    </div>

                    {/* Ficha técnica */}
                    <div className="grid gap-x-8 sm:grid-cols-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between gap-3 border-t border-dashed border-stone-200 py-3"
                            >
                                <Bar className="h-4 w-28" />
                                <Bar className="h-4 w-20" />
                            </div>
                        ))}
                    </div>

                    {/* Descripción */}
                    <div className="space-y-3">
                        <Bar className="h-3 w-24" />
                        <Bar className="h-4 w-full" />
                        <Bar className="h-4 w-full" />
                        <Bar className="h-4 w-5/6" />
                        <Bar className="h-4 w-2/3" />
                    </div>
                </div>

                {/* Columna lateral */}
                <aside className="space-y-4">
                    <div className="space-y-4 rounded-sm border border-stone-200 bg-white p-5">
                        <Bar className="h-10 w-full" />
                        <div className="space-y-2">
                            <Bar className="h-3 w-16" />
                            <Bar className="h-9 w-40" />
                        </div>
                        <div className="space-y-2 border-t border-dashed border-stone-200 pt-4">
                            <Bar className="h-3 w-24" />
                            <Bar className="h-5 w-44" />
                            <Bar className="h-4 w-32" />
                        </div>
                        <div className="flex gap-2">
                            <Bar className="h-10 flex-1" />
                            <Bar className="h-10 flex-1" />
                        </div>
                    </div>

                    <div className="space-y-3 rounded-sm border border-stone-200 bg-white p-5">
                        <Bar className="h-5 w-36" />
                        <Bar className="h-10 w-full" />
                        <Bar className="h-10 w-full" />
                        <Bar className="h-24 w-full" />
                        <Bar className="h-10 w-full" />
                    </div>
                </aside>
            </div>
        </div>
    )
}