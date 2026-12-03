"use client"

import { useId, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    LockPasswordIcon,
    ViewIcon,
    ViewOffSlashIcon,
    Alert02Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api"
import { changePasswordSchema } from "@/features/schemas/accounts/change-password.schema"
import { useAuth } from "@/features/providers/AuthProvider"

type FieldName = "currentPassword" | "newPassword" | "confirmPassword"
type FieldErrors = Partial<Record<FieldName, string>>

type PasswordFieldProps = {
    name: FieldName
    label: string
    autoComplete: "current-password" | "new-password"
    error?: string
    hint?: string
}

function PasswordField({ name, label, autoComplete, error, hint }: PasswordFieldProps) {
    const [visible, setVisible] = useState(false)
    const id = useId()
    const messageId = `${id}-message`

    return (
        <div className="space-y-1.5">
            <Label htmlFor={id} className="text-sm font-medium text-teal-950">
                {label}
            </Label>

            <div className="relative">
                <HugeiconsIcon
                    icon={LockPasswordIcon}
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-teal-950/50"
                />

                <Input
                    id={id}
                    name={name}
                    type={visible ? "text" : "password"}
                    autoComplete={autoComplete}
                    required
                    aria-invalid={!!error}
                    aria-describedby={error || hint ? messageId : undefined}
                    className="h-11 bg-white pl-10 pr-11 aria-invalid:border-destructive"
                />

                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={visible}
                    className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-teal-950/60 transition-colors hover:bg-teal-950/5 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                >
                    <HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} size={18} />
                </button>
            </div>

            {error ? (
                <p id={messageId} role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
                    <HugeiconsIcon icon={Alert02Icon} size={15} className="shrink-0" />
                    {error}
                </p>
            ) : hint ? (
                <p id={messageId} className="text-xs text-teal-950/60">
                    {hint}
                </p>
            ) : null}
        </div>
    )
}


export function ChangePasswordForm() {
    
    const router = useRouter()
    const { setUser } = useAuth()
    const [pending, startTransition] = useTransition()
    const [errors, setErrors] = useState<FieldErrors>({})

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)

        const parsed = changePasswordSchema.safeParse({
            currentPassword: formData.get("currentPassword"),
            newPassword: formData.get("newPassword"),
            confirmPassword: formData.get("confirmPassword"),
        })

        if (!parsed.success) {
            const fieldErrors: FieldErrors = {}
            for (const issue of parsed.error.issues) {
                const key = issue.path[0] as FieldName
                if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
            }
            setErrors(fieldErrors)
            return
        }

        setErrors({})
        const { currentPassword, newPassword } = parsed.data

        startTransition(async () => {
            try {
                const res = await apiFetch("/auth/change-password", {
                    method: "PATCH",
                    body: JSON.stringify({ currentPassword, newPassword }),
                })

                if (res.ok) {
                    //- El backend cerró todas las sesiones y borró las cookies
                    setUser(null)
                    router.replace("/login?contrasena=actualizada")
                    return
                }

                const body = await res.json().catch(() => null)
                const message = typeof body?.message === "string" ? body.message : undefined

                if (res.status === 400 && message?.includes("actual es incorrecta")) {
                    setErrors({ currentPassword: message })
                    return
                }

                toast.add({
                    type: "error",
                    description: message ?? "No pudimos cambiar la contraseña. Probá de nuevo.",
                })
            } catch {
                toast.add({ type: "error", description: "Error de conexión. Probá de nuevo." })
            }
        })
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="w-full max-w-lg space-y-6 rounded-xl border border-teal-950/10 bg-white p-6 shadow-sm md:p-8"
        >
            <div className="space-y-5">
                <PasswordField
                    name="currentPassword"
                    label="Contraseña actual"
                    autoComplete="current-password"
                    error={errors.currentPassword}
                />

                <div className="h-px bg-teal-950/10" />

                <PasswordField
                    name="newPassword"
                    label="Nueva contraseña"
                    autoComplete="new-password"
                    error={errors.newPassword}
                    hint="Entre 8 y 72 caracteres."
                />

                <PasswordField
                    name="confirmPassword"
                    label="Repetir nueva contraseña"
                    autoComplete="new-password"
                    error={errors.confirmPassword}
                />
            </div>

            <p className="rounded-lg bg-lime-100/60 px-3 py-2 text-xs text-teal-950">
                Por seguridad, al cambiar la contraseña vamos a cerrar tu sesión en todos los dispositivos. Vas a volver a ingresar con la nueva.
            </p>

            <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-teal-950/60">
                    ¿No recordás la actual?{" "}
                    <a
                        href="/olvide-contrasena"
                        className="font-medium text-lime-700 underline-offset-4 hover:underline"
                    >
                        Recuperala por mail
                    </a>
                </p>

                <Button
                    type="submit"
                    disabled={pending}
                    className="h-11 bg-teal-950 px-6 text-white hover:bg-teal-900 disabled:opacity-60"
                >
                    {pending ? "Guardando..." : "Cambiar contraseña"}
                </Button>
            </div>
        </form>
    )
}