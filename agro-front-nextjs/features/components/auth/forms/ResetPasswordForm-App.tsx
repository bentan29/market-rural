'use client'

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { resetPasswordSchema, ResetPasswordValues } from "@/features/schemas/accounts/password-reset.schema"
import { resetPasswordAction } from "@/features/actions/auth/password-reset.action"
import { toast } from "@/components/ui/toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { EyeIcon, EyeOffIcon, LoaderIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { authErrorClass, authInputGroupClass, authLabelClass } from "../styles/auth-styles"

const cardClass = "w-full max-w-md rounded-sm border border-white/15 bg-lime-950/30 p-6 text-white shadow-2xl backdrop-blur-md md:p-8"
const linkButton =
    "inline-flex h-11 items-center justify-center rounded-sm bg-brand px-6 text-sm font-semibold text-brand-foreground outline-none hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-lime-400/60"

type Props = { token: string | null }

type PasswordFieldProps = {
    show: boolean
    onToggle: () => void
    disabled: boolean
    autoComplete: string
    field: React.ComponentProps<typeof InputGroupInput>
    invalid: boolean
}

const PasswordInput = ({ show, onToggle, disabled, autoComplete, field, invalid }: PasswordFieldProps) => (
    <InputGroup className={authInputGroupClass}>
        <InputGroupInput
            {...field}
            type={show ? "text" : "password"}
            autoComplete={autoComplete}
            disabled={disabled}
            aria-invalid={invalid}
            className="text-white placeholder:text-white/40"
        />
        <InputGroupAddon align="inline-end">
            <InputGroupButton
                type="button"
                size="icon-xs"
                className="text-white/70 hover:bg-white/10 hover:text-white"
                onClick={onToggle}
                aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
                <HugeiconsIcon icon={show ? EyeOffIcon : EyeIcon} />
            </InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
)

export const ResetPasswordFormApp = ({ token }: Props) => {
    const [isPending, startTransition] = useTransition()
    const [showPassword, setShowPassword] = useState(false)
    const [done, setDone] = useState(false)
    const [failure, setFailure] = useState<string | null>(null)

    //- El token ya está en memoria: se saca de la barra de direcciones y del historial
    useEffect(() => {
        if (token) window.history.replaceState(null, "", "/restablecer-contrasena")
    }, [token])

    const form = useForm<ResetPasswordValues>({
        resolver: zodResolver(resetPasswordSchema),
        mode: "onTouched",
        defaultValues: { password: "", confirmPassword: "" },
    })

    function onSubmit(values: ResetPasswordValues) {
        if (!token) return

        startTransition(async () => {
            const res = await resetPasswordAction(token, values.password)

            if (!res.ok) {
                //- Enlace inválido, usado o vencido: no se puede reintentar con el mismo, hay que pedir otro
                if (res.code) {
                    setFailure(res.message)
                    return
                }
                toast.add({ type: "error", description: res.message })
                return
            }

            setDone(true)
        })
    }

    if (!token || failure) {
        return (
            <div className={cardClass}>
                <div role="alert" className="flex flex-col gap-4">
                    <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                        Enlace <span className="text-lime-400">no válido.</span>
                    </h1>
                    <p className="text-white/75">{failure ?? "El enlace no es válido."}</p>
                    <Link href="/olvide-contrasena" className={linkButton}>
                        Pedir un enlace nuevo
                    </Link>
                </div>
            </div>
        )
    }

    if (done) {
        return (
            <div className={cardClass}>
                <div role="status" className="flex flex-col gap-4">
                    <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                        Contraseña <span className="text-lime-400">actualizada.</span>
                    </h1>
                    <p className="text-white/75">
                        Por seguridad cerramos tus sesiones abiertas. Ingresá con tu contraseña nueva.
                    </p>
                    <Link href="/login" className={linkButton}>
                        Iniciar sesión
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className={cardClass}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <FieldGroup>
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                            <Image
                                src="/images/logos/simbolo-oscuro.png"
                                alt=""
                                width={36}
                                height={36}
                                priority
                                className="size-6 shrink-0"
                            />
                            <span className="w-fit border-l-2 border-brand pl-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
                                Corbench · <span className="rounded-xs bg-brand px-2 py-0.5 text-white">Nueva contraseña</span>
                            </span>
                        </div>

                        <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                            Elegí tu <span className="text-lime-400">contraseña nueva.</span>
                        </h1>

                        <FieldDescription className="text-white/70">
                            Mínimo 8 caracteres. Al guardarla se cierran tus sesiones abiertas.
                        </FieldDescription>
                    </div>

                    <Controller
                        name="password"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className={authLabelClass}>Contraseña nueva</FieldLabel>
                                <PasswordInput
                                    field={{ ...field, id: field.name }}
                                    show={showPassword}
                                    onToggle={() => setShowPassword((v) => !v)}
                                    disabled={isPending}
                                    autoComplete="new-password"
                                    invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="confirmPassword"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className={authLabelClass}>Repetí la contraseña</FieldLabel>
                                <PasswordInput
                                    field={{ ...field, id: field.name }}
                                    show={showPassword}
                                    onToggle={() => setShowPassword((v) => !v)}
                                    disabled={isPending}
                                    autoComplete="new-password"
                                    invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <Button
                        type="submit"
                        size="lg"
                        className="w-full bg-brand text-brand-foreground hover:bg-brand-hover"
                        disabled={isPending}
                    >
                        {isPending && <HugeiconsIcon icon={LoaderIcon} className="mr-2 size-4 animate-spin" />}
                        {isPending ? "Guardando..." : "Guardar contraseña"}
                    </Button>
                </FieldGroup>
            </form>
        </div>
    )
}