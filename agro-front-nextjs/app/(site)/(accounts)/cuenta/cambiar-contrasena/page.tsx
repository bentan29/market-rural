import { ChangePasswordForm } from "@/features/components/auth/forms/ChangePassword"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Seguridad",
}

export default function CambiarContrasenaPage() {
    return (
        <div className="mx-auto w-full max-w-xl p-4 md:p-6 space-y-10">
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