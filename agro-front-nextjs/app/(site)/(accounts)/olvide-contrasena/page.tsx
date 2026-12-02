import { ForgotPasswordFormApp } from "@/features/components/auth/forms/ForgotPasswordForm-App"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Recuperar contraseña",
    robots: { index: false, follow: false },
}

export default function OlvideContrasenaPage() {
    return (
        <div className="flex min-h-[calc(100svh-var(--header-height))] items-center justify-center bg-teal-950 p-6">
            <ForgotPasswordFormApp />
        </div>
    )
}