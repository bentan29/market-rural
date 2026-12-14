import { MACHINE_GROUPS } from "./type-machine.constant"

type Base = { label: string; short: string }

export type SpecField =
    | (Base & { kind: "int" | "decimal"; unit: string; min: number; max: number; placeholder: string })
    | (Base & { kind: "select"; options: readonly { value: string; label: string }[] })
    | (Base & { kind: "boolean" })

export const SPEC_FIELDS = {
    threshingHours: { label: "Horas de trilla", short: "Trilla", kind: "int", unit: "h", min: 0, max: 100_000, placeholder: "2500" },
    headerWidth: { label: "Ancho de cabezal", short: "Cabezal", kind: "decimal", unit: "m", min: 0.5, max: 60, placeholder: "9" },
    rows: { label: "Cantidad de surcos", short: "Surcos", kind: "int", unit: "", min: 1, max: 80, placeholder: "24" },
    rowSpacing: { label: "Distancia entre surcos", short: "Entre surcos", kind: "int", unit: "cm", min: 10, max: 200, placeholder: "52" },
    tankCapacity: { label: "Capacidad del tanque", short: "Tanque", kind: "int", unit: "L", min: 1, max: 100_000, placeholder: "3000" },
    boomWidth: { label: "Ancho de barra", short: "Barra", kind: "decimal", unit: "m", min: 1, max: 60, placeholder: "28" },
    workingWidth: { label: "Ancho de trabajo", short: "Ancho", kind: "decimal", unit: "m", min: 0.5, max: 60, placeholder: "4.5" },
    balesCount: { label: "Fardos hechos", short: "Fardos", kind: "int", unit: "", min: 0, max: 1_000_000, placeholder: "15000" },
    baleType: {
        label: "Tipo de fardo", short: "Fardo", kind: "select",
        options: [{ value: "round", label: "Redondo" }, { value: "square", label: "Prismático" }],
    },
    throughput: { label: "Capacidad de procesamiento", short: "Capacidad", kind: "decimal", unit: "t/h", min: 0.1, max: 2000, placeholder: "100" },
    payload: { label: "Capacidad de carga", short: "Carga", kind: "decimal", unit: "t", min: 0.1, max: 200, placeholder: "30" },
    axles: { label: "Cantidad de ejes", short: "Ejes", kind: "int", unit: "", min: 1, max: 9, placeholder: "3" },
    mileage: { label: "Kilometraje", short: "Km", kind: "int", unit: "km", min: 0, max: 3_000_000, placeholder: "350000" },
    traction: {
        label: "Tracción", short: "Tracción", kind: "select",
        options: [{ value: "4x2", label: "4x2" }, { value: "4x4", label: "4x4" }],
    },
    axleConfig: {
        label: "Configuración de ejes", short: "Ejes", kind: "select",
        options: [
            { value: "4x2", label: "4x2" }, { value: "6x2", label: "6x2" },
            { value: "6x4", label: "6x4" }, { value: "8x4", label: "8x4" },
        ],
    },
    cab: { label: "Cabina", short: "Cabina", kind: "boolean" },
    operatingWeight: { label: "Peso operativo", short: "Peso", kind: "decimal", unit: "t", min: 0.1, max: 1000, placeholder: "20" },
    liftCapacity: { label: "Capacidad de elevación", short: "Elevación", kind: "decimal", unit: "t", min: 0.1, max: 1500, placeholder: "5" },
    maxHeight: { label: "Altura máxima", short: "Altura", kind: "decimal", unit: "m", min: 1, max: 300, placeholder: "12" },
    powerKva: { label: "Potencia", short: "Potencia", kind: "int", unit: "kVA", min: 1, max: 10_000, placeholder: "100" },
} as const satisfies Record<string, SpecField>

export type SpecKey = keyof typeof SPEC_FIELDS

//- Los 3 datos que muestra la card, además del año
export type CardSlot = "year" | "hours" | "horsepower" | SpecKey

export type SpecProfile = {
    hours: { label: string } | null //- null = ese tipo de máquina no tiene horas
    horsepower: { label: string } | null
    fields: readonly SpecKey[]
    card: readonly CardSlot[]
}

const ENGINE_HOURS = { label: "Horas de motor" }
const USE_HOURS = { label: "Horas de uso" }
const HP = { label: "Potencia (HP)" }

const DEFAULT_PROFILE: SpecProfile = {
    hours: USE_HOURS,
    horsepower: HP,
    fields: [],
    card: ["year", "hours", "horsepower"],
}

//- Por grupo (el nombre tiene que ser igual al de MACHINE_GROUPS)
const GROUP_PROFILES: Record<string, SpecProfile> = {
    "Tractores": { hours: ENGINE_HOURS, horsepower: HP, fields: ["traction", "cab"], card: ["year", "hours", "horsepower"] },
    "Cosecha": { hours: ENGINE_HOURS, horsepower: HP, fields: [], card: ["year", "hours", "horsepower"] },
    "Siembra y fertilización": { hours: null, horsepower: null, fields: ["rows", "rowSpacing"], card: ["year", "rows", "rowSpacing"] },
    "Pulverización y riego": { hours: ENGINE_HOURS, horsepower: HP, fields: ["tankCapacity", "boomWidth"], card: ["year", "tankCapacity", "boomWidth"] },
    "Aviación agrícola": { hours: { label: "Horas de vuelo" }, horsepower: HP, fields: [], card: ["year", "hours", "horsepower"] },
    "Labranza": { hours: null, horsepower: null, fields: ["workingWidth"], card: ["year", "workingWidth"] },
    "Forraje y heno": { hours: null, horsepower: null, fields: ["balesCount", "baleType", "workingWidth"], card: ["year", "balesCount", "workingWidth"] },
    "Granos y poscosecha": { hours: USE_HOURS, horsepower: HP, fields: ["throughput", "payload"], card: ["year", "throughput", "payload"] },
    "Transporte": { hours: null, horsepower: null, fields: ["payload", "axles"], card: ["year", "payload", "axles"] },
    "Camiones": { hours: null, horsepower: HP, fields: ["mileage", "axleConfig", "payload"], card: ["year", "mileage", "axleConfig"] },
    "Semirremolques y acoplados": { hours: null, horsepower: null, fields: ["payload", "axles"], card: ["year", "payload", "axles"] },
    "Carga y construcción": { hours: ENGINE_HOURS, horsepower: HP, fields: ["operatingWeight", "liftCapacity"], card: ["year", "hours", "operatingWeight"] },
    "Obras viales y áridos": { hours: ENGINE_HOURS, horsepower: HP, fields: ["operatingWeight"], card: ["year", "hours", "operatingWeight"] },
    "Grúas y plataformas": { hours: USE_HOURS, horsepower: null, fields: ["liftCapacity", "maxHeight"], card: ["year", "liftCapacity", "maxHeight"] },
    "Generación y equipos": { hours: USE_HOURS, horsepower: HP, fields: ["powerKva"], card: ["year", "hours", "powerKva"] },
    "Ganadería y alambrado": { hours: null, horsepower: null, fields: [], card: ["year"] },
    "Forestal y desmalezado": { hours: ENGINE_HOURS, horsepower: HP, fields: [], card: ["year", "hours", "horsepower"] },
    "Otros": DEFAULT_PROFILE,
}

//- Excepciones puntuales dentro de un grupo
const TYPE_OVERRIDES: Record<string, Partial<SpecProfile>> = {
    combine_harvester: { fields: ["threshingHours", "headerWidth"], card: ["year", "hours", "threshingHours"] },
    grain_header: { hours: null, horsepower: null, fields: ["headerWidth", "rows"], card: ["year", "headerWidth", "rows"] },
    corn_header: { hours: null, horsepower: null, fields: ["headerWidth", "rows"], card: ["year", "headerWidth", "rows"] },
    platform_header: { hours: null, horsepower: null, fields: ["headerWidth", "rows"], card: ["year", "headerWidth", "rows"] },
}

//- Lista con tipo común: evita la unión de tuplas de `as const`
const GROUPS: readonly { readonly label: string; readonly items: readonly { readonly value: string }[] }[] = MACHINE_GROUPS

const GROUP_BY_TYPE: ReadonlyMap<string, string> = new Map(
    GROUPS.flatMap((group) => group.items.map((item) => [item.value, group.label] as const)),
)

export function getSpecProfile(machineType: string): SpecProfile {
    const group = GROUP_BY_TYPE.get(machineType)
    const base = (group && GROUP_PROFILES[group]) || DEFAULT_PROFILE
    const override = TYPE_OVERRIDES[machineType]
    return override ? { ...base, ...override } : base
}

//- Campos de varios tipos a la vez, sin repetir (para los filtros del catálogo)
export function getSpecFieldsForTypes(types: readonly string[]): { key: SpecKey; field: SpecField }[] {
    const keys = new Set<SpecKey>()
    for (const type of types) {
        for (const key of getSpecProfile(type).fields) keys.add(key)
    }
    return [...keys].map((key) => ({ key, field: SPEC_FIELDS[key] }))
}

const isSpecKey = (key: string): key is SpecKey => Object.prototype.hasOwnProperty.call(SPEC_FIELDS, key)

//- 12.5 → "12,5 m" / "4x4" / "Sí"
export function formatSpecValue(key: SpecKey, value: unknown): string | null {
    if (value === undefined || value === null || value === "") return null
    const field: SpecField = SPEC_FIELDS[key]

    switch (field.kind) {
        case "int":
        case "decimal":
            if (typeof value !== "number") return null
            return `${value.toLocaleString("es-UY")}${field.unit ? ` ${field.unit}` : ""}`
        case "select":
            return field.options.find((option) => option.value === value)?.label ?? null
        case "boolean":
            return typeof value === "boolean" ? (value ? "Sí" : "No") : null
    }
}

//- Texto del formulario → valor listo para el backend. {} = vacío
export function parseSpecInput(
    field: SpecField,
    raw: string | undefined,
): { value?: number | string | boolean; error?: string } {
    const text = (raw ?? "").trim()
    if (text === "") return {}

    switch (field.kind) {
        case "int": {
            if (!/^\d+$/.test(text)) return { error: "Ingresá solo números enteros" }
            const n = Number(text)
            if (n < field.min || n > field.max) return { error: `Debe estar entre ${field.min} y ${field.max}` }
            return { value: n }
        }
        case "decimal": {
            if (!/^\d+(?:[.,]\d{1,2})?$/.test(text)) return { error: "Solo números, hasta 2 decimales (ej: 12.5)" }
            const n = Number(text.replace(",", "."))
            if (n < field.min || n > field.max) return { error: `Debe estar entre ${field.min} y ${field.max}` }
            return { value: n }
        }
        case "select":
            return field.options.some((option) => option.value === text) ? { value: text } : { error: "Opción inválida" }
        case "boolean":
            return text === "true" || text === "false" ? { value: text === "true" } : { error: "Opción inválida" }
    }
}

//- Lo que se manda al backend: solo los campos que corresponden al tipo elegido
export function buildSpecs(
    machineType: string,
    raw: Record<string, string | undefined>,
): Record<string, number | string | boolean> {
    const out: Record<string, number | string | boolean> = {}

    for (const key of getSpecProfile(machineType).fields) {
        const { value } = parseSpecInput(SPEC_FIELDS[key], raw[key])
        if (value !== undefined) out[key] = value
    }
    return out
}

//- Al editar: los datos guardados (números y booleanos) → texto para los inputs
export function specsToFormValues(specs: unknown): Record<string, string> {
    if (!specs || typeof specs !== "object" || Array.isArray(specs)) return {}

    const out: Record<string, string> = {}
    for (const [key, value] of Object.entries(specs)) {
        if (!isSpecKey(key) || value === null || value === undefined) continue
        out[key] = String(value)
    }
    return out
}