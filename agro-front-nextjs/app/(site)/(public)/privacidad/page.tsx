import type { Metadata } from "next"
import { LegalDocument } from "@/features/components/legal/LegalDocument"
import { PRIVACY_INTRO, PRIVACY_SECTIONS } from "@/features/components/legal/terms/privacy"

export const metadata: Metadata = {
    title: "Política de privacidad",
    description:
        "Qué datos recoge Corbench, para qué los usa, con quién los comparte y cómo podés ejercer tus derechos.",
}

export default function PrivacidadPage() {
    return (
        <LegalDocument
            title="Política de privacidad"
            intro={PRIVACY_INTRO}
            sections={PRIVACY_SECTIONS}
            related={{ href: "/terminos", label: "Términos y condiciones" }}
        />
    )
}