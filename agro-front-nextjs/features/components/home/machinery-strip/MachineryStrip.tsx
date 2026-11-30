"use client"

import { useSyncExternalStore } from "react"
import ScrollVelocity from "@/components/ScrollVelocity" // ajustá la ruta a donde lo dejó el instalador
import { MACHINE_GROUPS, type MachineItem } from "@/features/constants/products/type-machine.constant"

//- Un "store" por consulta, definido fuera del componente: las funciones mantienen su identidad entre renders
function mediaStore(query: string) {
    return {
        subscribe: (callback: () => void) => {
            const mq = window.matchMedia(query)
            mq.addEventListener("change", callback)
            return () => mq.removeEventListener("change", callback)
        },
        getSnapshot: () => window.matchMedia(query).matches,
    }
}

const desktopStore = mediaStore("(min-width: 768px)")
const reducedMotionStore = mediaStore("(prefers-reduced-motion: reduce)")
const getServerSnapshot = () => false

//- Solo las etiquetas, sin "Otra maquinaria" (es un comodín, no un tipo). Salen de MACHINE_GROUPS: al sumar categorías aparecen solas
const LABELS = MACHINE_GROUPS.flatMap<MachineItem>((group) => group.items)
    .filter((item) => item.value !== "other")
    .map((item) => item.label)

//- Espacios que no se colapsan: así el separador se ve también entre el final de una vuelta y el comienzo de la siguiente
const SEPARATOR = "\u00A0\u00A0·\u00A0\u00A0"

//- Dos filas, repartidas de a una: cada fila mezcla tipos de todos los rubros y las dos tienen un largo parecido
const ROWS = [0, 1].map((row) => LABELS.filter((_, index) => index % 2 === row).join(SEPARATOR) + SEPARATOR)

//- Para quien pidió "reducir movimiento": unas pocas etiquetas, quietas
const STATIC_PREVIEW = LABELS.slice(0, 8).join(SEPARATOR)

export function MachineryStrip() {

    const isDesktop = useSyncExternalStore(desktopStore.subscribe, desktopStore.getSnapshot, getServerSnapshot)
    const reducedMotion = useSyncExternalStore(
        reducedMotionStore.subscribe,
        reducedMotionStore.getSnapshot,
        getServerSnapshot,
    )

    return (
        //- Decorativa: oculta para lectores de pantalla y sin interacción (no atrapa el scroll táctil de la página)
        <section
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden border-y border-white/10 bg-lime-600 py-2 md:py-4"
        >
            {reducedMotion ? (
                <p className="truncate px-6 text-center text-xs uppercase tracking-[0.2em] text-white">
                    {STATIC_PREVIEW}
                </p>
            ) : (
                <ScrollVelocity
                    texts={ROWS}
                    velocity={60}
                    skewWithVelocity={0}
                    scaleWithVelocity={0}
                    draggable={false}
                    fontSize={isDesktop ? 44 : 30}
                    fontWeight={700}
                    className="whitespace-nowrap uppercase tracking-wide text-white text-sm"
                    numCopies={3}
                    damping={50}
                    stiffness={400}
                    separator=""
                    fadeEdges
                    outlineAlternate={false}
                    gap={0}
                    pauseOnHover={false}
                />
            )}
        </section>
    )
}