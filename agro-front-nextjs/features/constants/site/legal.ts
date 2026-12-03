import { corbenchMail } from "../corbench/contacts"

//- Datos del titular. Completá los que dicen [COMPLETAR] antes de publicar
export const LEGAL = {
    brand: "Corbench",
    holder: "[COMPLETAR: nombre o razón social del titular]",
    address: "[COMPLETAR: domicilio]",
    contactEmail: corbenchMail,
    governingLaw: "las leyes de la República Oriental del Uruguay",
    jurisdiction: "los tribunales competentes de Uruguay", //- revisar con el abogado
    minAge: 18,
    updatedAt: "30 de noviembre de 2026", //- cambiala cada vez que edites los textos
} as const

//- Mientras quede algún [COMPLETAR], las páginas legales muestran un aviso
export const LEGAL_PENDING = Object.values(LEGAL).some(
    (value) => typeof value === "string" && value.startsWith("[COMPLETAR"),
)