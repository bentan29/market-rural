//- En los textos se pueden usar estos atajos: {email}, {terminos}, {privacidad}, {urcdp} y `código`
export type LegalBlock =
    | { type: "p"; text: string }
    | { type: "ul"; items: string[] }

export type LegalSection = {
    title: string
    blocks: LegalBlock[]
}