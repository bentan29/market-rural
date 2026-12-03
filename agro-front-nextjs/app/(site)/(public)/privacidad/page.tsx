import type { Metadata } from "next"
import { LegalDocument } from "@/features/components/legal/LegalDocument"
import { PRIVACY_INTRO, PRIVACY_SECTIONS } from "@/features/components/legal/terms/privacy"
import { createMetadata } from "@/features/constants/site/seo"

export const metadata: Metadata = createMetadata({
    title: "Política de privacidad",
    description:
        "Qué datos recoge Corbench, para qué los usa, con quién los comparte y cómo podés ejercer tus derechos.",
    path: "/privacidad",
})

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