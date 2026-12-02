import type { Metadata } from "next"
import { LegalDocument } from "@/features/components/legal/LegalDocument"
import { TERMS_INTRO, TERMS_SECTIONS } from "@/features/components/legal/terms/terms"

export const metadata: Metadata = {
    title: "Términos y condiciones",
    description:
        "Las reglas para usar Corbench: qué hace la plataforma, qué responsabilidad tiene cada parte y qué no está permitido.",
}

export default function TerminosPage() {
    return (
        <LegalDocument
            title="Términos y condiciones"
            intro={TERMS_INTRO}
            sections={TERMS_SECTIONS}
            related={{ href: "/privacidad", label: "Política de privacidad" }}
        />
    )
}