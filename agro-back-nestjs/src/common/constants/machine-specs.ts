//- Campos extra por tipo de máquina. Se guardan en Listing.specs (JSON).
//- Las claves tienen que coincidir con las del front (machine-specs.constant.ts).

export type SpecDef =
    | { kind: 'int'; min: number; max: number }
    | { kind: 'decimal'; min: number; max: number }
    | { kind: 'select'; options: readonly string[] }
    | { kind: 'boolean' }

export const SPEC_DEFS = {
    threshingHours: { kind: 'int', min: 0, max: 100_000 },       // horas de trilla
    headerWidth: { kind: 'decimal', min: 0.5, max: 60 },         // ancho de cabezal (m)
    rows: { kind: 'int', min: 1, max: 80 },                      // cantidad de surcos
    rowSpacing: { kind: 'int', min: 10, max: 200 },              // distancia entre surcos (cm)
    tankCapacity: { kind: 'int', min: 1, max: 100_000 },         // tanque (L)
    boomWidth: { kind: 'decimal', min: 1, max: 60 },             // ancho de barra (m)
    workingWidth: { kind: 'decimal', min: 0.5, max: 60 },        // ancho de trabajo (m)
    balesCount: { kind: 'int', min: 0, max: 1_000_000 },         // fardos hechos
    baleType: { kind: 'select', options: ['round', 'square'] },
    throughput: { kind: 'decimal', min: 0.1, max: 2000 },        // capacidad (t/h)
    payload: { kind: 'decimal', min: 0.1, max: 200 },            // capacidad de carga (t)
    axles: { kind: 'int', min: 1, max: 9 },                      // cantidad de ejes
    mileage: { kind: 'int', min: 0, max: 3_000_000 },            // kilometraje
    traction: { kind: 'select', options: ['4x2', '4x4'] },       // tracción (tractores)
    axleConfig: { kind: 'select', options: ['4x2', '6x2', '6x4', '8x4'] }, // camiones
    cab: { kind: 'boolean' },                                    // con cabina
    operatingWeight: { kind: 'decimal', min: 0.1, max: 1000 },   // peso operativo (t)
    liftCapacity: { kind: 'decimal', min: 0.1, max: 1500 },      // capacidad de elevación (t)
    maxHeight: { kind: 'decimal', min: 1, max: 300 },            // altura máxima (m)
    powerKva: { kind: 'int', min: 1, max: 10_000 },              // potencia (kVA)
} as const satisfies Record<string, SpecDef>

export type SpecKey = keyof typeof SPEC_DEFS

//- hasOwnProperty: evita que "constructor" o "__proto__" pasen como clave válida
export const isSpecKey = (key: string): key is SpecKey =>
    Object.prototype.hasOwnProperty.call(SPEC_DEFS, key)