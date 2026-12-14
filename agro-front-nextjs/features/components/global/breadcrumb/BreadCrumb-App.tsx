'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import React from 'react'
import { BREADCRUMB_LABELS, BREADCRUMB_UNLINKED } from './breadcrumb'

type AppBreadcrumbProps = {
    /** Se suman a las etiquetas por defecto (y las pisan) */
    labels?: Record<string, string>
    /** Segmentos sin página propia: se muestran sin enlace */
    unlinked?: string[]
}

//- Texto de respaldo para segmentos que no están en el mapa (ids, slugs...)
const fallbackLabel = (segment: string) => {
    let decoded = segment
    try {
        decoded = decodeURIComponent(segment)
    } catch {
        //- Segmento con un % mal formado: se usa tal cual
    }

    const text = decoded.replace(/[-_]/g, ' ')
    return text.charAt(0).toUpperCase() + text.slice(1)
}

export function AppBreadcrumb({ labels = {}, unlinked = [] }: AppBreadcrumbProps) {
    const pathname = usePathname()

    const allLabels = { ...BREADCRUMB_LABELS, ...labels }
    const noLink = new Set([...BREADCRUMB_UNLINKED, ...unlinked])

    const segments = pathname.split('/').filter(Boolean)
    const last = segments.length - 1

    return (
        <Breadcrumb className="min-w-0">
            {/* Una sola línea; en el celular solo se ven los dos últimos niveles */}
            <BreadcrumbList className="flex-nowrap gap-1.5 text-xs sm:gap-2.5 sm:text-sm">
                {segments.map((segment, index) => {
                    const href = `/${segments.slice(0, index + 1).join('/')}`
                    const isLast = index === last

                    //- En el celular se ocultan los niveles anteriores al penúltimo
                    const hiddenOnMobile = index < last - 1

                    const label = allLabels[segment] ?? fallbackLabel(segment)

                    return (
                        <React.Fragment key={href}>
                            {index > 0 && (
                                <BreadcrumbSeparator
                                    className={index < last ? 'hidden shrink-0 sm:block' : 'shrink-0'}
                                />
                            )}

                            <BreadcrumbItem
                                className={hiddenOnMobile ? 'hidden min-w-0 sm:inline-flex' : 'min-w-0'}
                            >
                                {isLast ? (
                                    <BreadcrumbPage className="block max-w-[11rem] truncate sm:max-w-md">
                                        {label}
                                    </BreadcrumbPage>
                                ) : noLink.has(segment) ? (
                                    <span className="block max-w-[8rem] truncate sm:max-w-xs">{label}</span>
                                ) : (
                                    <Link
                                        href={href}
                                        className="block max-w-[8rem] truncate transition-colors hover:text-foreground sm:max-w-xs"
                                    >
                                        {label}
                                    </Link>
                                )}
                            </BreadcrumbItem>
                        </React.Fragment>
                    )
                })}
            </BreadcrumbList>
        </Breadcrumb>
    )
}