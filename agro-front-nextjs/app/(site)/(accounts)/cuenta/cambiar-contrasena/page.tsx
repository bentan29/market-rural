import { ChangePasswordForm } from "@/features/components/auth/forms/ChangePassword"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Seguridad",
}

export default function CambiarContrasenaPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Seguridad</h1>
                <p className="text-sm text-muted-foreground">
                    Cambiá la contraseña con la que ingresás a Corbench.
                </p>
            </div>
            <ChangePasswordForm />
        </div>
    )
}