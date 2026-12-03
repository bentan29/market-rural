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

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {segments.map((segment, index) => {
                    const href = `/${segments.slice(0, index + 1).join('/')}`
                    const isLast = index === segments.length - 1

                    const label = allLabels[segment] ?? fallbackLabel(segment)

                    return (
                        <React.Fragment key={href}>
                            {index > 0 && <BreadcrumbSeparator />}

                            <BreadcrumbItem>
                                {isLast ? (
                                    <BreadcrumbPage>
                                        {label}
                                    </BreadcrumbPage>
                                ) : noLink.has(segment) ? (
                                    <span>{label}</span>
                                ) : (
                                    <Link
                                        href={href}
                                        className="hover:text-foreground transition-colors"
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