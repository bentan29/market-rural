import { BadRequestException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { isSpecKey, SPEC_DEFS, type SpecDef } from 'src/common/constants/machine-specs'

const MAX_FILTERS = 10

function parseSpecValue(key: string, def: SpecDef, raw: unknown): number | string | boolean {
    const invalid = () => new BadRequestException(`Dato inválido: ${key}`)

    switch (def.kind) {
        case 'int':
            if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < def.min || raw > def.max) throw invalid()
            return raw

        case 'decimal':
            //- Hasta 2 decimales
            if (
                typeof raw !== 'number' || !Number.isFinite(raw) ||
                raw < def.min || raw > def.max || Math.round(raw * 100) / 100 !== raw
            ) throw invalid()
            return raw

        case 'select':
            if (typeof raw !== 'string' || !def.options.includes(raw)) throw invalid()
            return raw

        case 'boolean':
            if (typeof raw !== 'boolean') throw invalid()
            return raw
    }
}

//- Valida los datos extra y devuelve solo lo permitido. null = no hay nada que guardar
export function sanitizeSpecs(raw: unknown): Prisma.InputJsonObject | null {
    if (raw === undefined || raw === null) return null

    if (typeof raw !== 'object' || Array.isArray(raw)) {
        throw new BadRequestException('Datos adicionales inválidos')
    }

    const out: Record<string, number | string | boolean> = {}

    for (const [key, value] of Object.entries(raw)) {
        //- Vacío = el vendedor no completó ese campo
        if (value === undefined || value === null || value === '') continue

        if (!isSpecKey(key)) throw new BadRequestException(`Dato desconocido: ${key}`)

        out[key] = parseSpecValue(key, SPEC_DEFS[key], value)
    }

    return Object.keys(out).length > 0 ? out : null
}

//- "threshingHours:max:3000" → filtro de Prisma. Lo inválido se ignora (la URL puede estar editada a mano)
export function specFilters(raw?: string[]): Prisma.ListingWhereInput[] {
    const filters: Prisma.ListingWhereInput[] = []

    for (const item of (raw ?? []).slice(0, MAX_FILTERS)) {
        const [key, op, value] = item.split(':')

        if (!key || !isSpecKey(key) || !op || value === undefined || value.trim() === '') continue

        const def: SpecDef = SPEC_DEFS[key]

        if (def.kind === 'int' || def.kind === 'decimal') {
            const n = Number(value)
            if (!Number.isFinite(n)) continue

            if (op === 'min') filters.push({ specs: { path: [key], gte: n } })
            else if (op === 'max') filters.push({ specs: { path: [key], lte: n } })
        } else if (def.kind === 'select') {
            if (op === 'eq' && def.options.includes(value)) {
                filters.push({ specs: { path: [key], equals: value } })
            }
        } else if (op === 'eq' && value === 'true') {
            filters.push({ specs: { path: [key], equals: true } })
        }
    }

    return filters
}