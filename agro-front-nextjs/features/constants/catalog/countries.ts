//- Mantenelo alineado con SELLER_COUNTRIES del backend.
export const CATALOG_COUNTRIES = [
    { slug: "uruguay", code: "UY", name: "Uruguay" },
    { slug: "argentina", code: "AR", name: "Argentina" },
    // { slug: "brasil", code: "BR", name: "Brasil" },
    // { slug: "paraguay", code: "PY", name: "Paraguay" },
] as const

export type CatalogCountry = (typeof CATALOG_COUNTRIES)[number]

export const COUNTRY_BY_SLUG: Record<string, CatalogCountry | undefined> = Object.fromEntries(
    CATALOG_COUNTRIES.map((country) => [country.slug, country]),
)

//- El resultado del COUNTRY_BY_SLUG seria 
// [
//     ["uruguay", { slug: "uruguay", code: "UY", name: "Uruguay" }],
//     ["argentina", { slug: "argentina", code: "AR", name: "Argentina" }],
//     ["brasil", { slug: "brasil", code: "BR", name: "Brasil" }],
// ]


//* Obtenemos el nombre del pais
export const COUNTRY_NAMES = new Map<string, string>(
    CATALOG_COUNTRIES.map((country) => [country.code, country.name])
)



//- "Uruguay, Argentina, Brasil y Paraguay": sale de CATALOG_COUNTRIES, así que al sumar un país aparece solo en todos los textos
export const COUNTRIES_SENTENCE = new Intl.ListFormat("es", { style: "long", type: "conjunction" }).format(
    CATALOG_COUNTRIES.map((country) => country.name),
)