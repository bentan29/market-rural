'use client'

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { forgotPasswordSchema, ForgotPasswordValues } from "@/features/schemas/accounts/password-reset.schema"
import { forgotPasswordAction } from "@/features/actions/auth/password-reset.action"
import { toast } from "@/components/ui/toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { authErrorClass, authInputClass, authLabelClass } from "../styles/auth-styles"

const cardClass = "w-full max-w-md rounded-sm border border-white/15 bg-lime-950/30 p-6 text-white shadow-2xl backdrop-blur-md md:p-8"

export const ForgotPasswordFormApp = () => {
    const [isPending, startTransition] = useTransition()
    const [sentTo, setSentTo] = useState<string | null>(null)

    const form = useForm<ForgotPasswordValues>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onTouched",
        defaultValues: { email: "" },
    })

    function onSubmit(values: ForgotPasswordValues) {
        startTransition(async () => {
            const res = await forgotPasswordAction(values.email)

            if (!res.ok) {
                toast.add({ type: "error", description: res.message })
                return
            }
            setSentTo(values.email)
        })
    }

    if (sentTo) {
        return (
            <div className={cardClass}>
                <div role="status" className="flex flex-col gap-4">
                    <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                        Revisá tu <span className="text-lime-400">correo.</span>
                    </h1>
                    <p className="text-white/75">
                        Si <strong className="text-white">{sentTo}</strong> tiene una cuenta, te enviamos un enlace para elegir una
                        contraseña nueva. Sirve por 1 hora. Si no te llega, revisá el correo no deseado.
                    </p>
                    <div className="flex flex-col gap-2 text-sm">
                        <button
                            type="button"
                            onClick={() => setSentTo(null)}
                            className="w-fit text-lime-400 underline underline-offset-4 hover:text-lime-300"
                        >
                            Usar otro email
                        </button>
                        <Link href="/login" className="w-fit text-white/80 underline underline-offset-4 hover:text-white">
                            Volver a ingresar
                        </Link>
                    </div>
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
                                Corbench · <span className="rounded-xs bg-brand px-2 py-0.5 text-white">Recuperar</span>
                            </span>
                        </div>

                        <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                            ¿Olvidaste tu <span className="text-lime-400">contraseña?</span>
                        </h1>

                        <FieldDescription className="text-white/70">
                            Escribí tu email y te enviamos un enlace para elegir una nueva.
                        </FieldDescription>
                    </div>

                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className={authLabelClass}>Email</FieldLabel>
                                <Input
                                    {...field}
                                    id={field.name}
                                    type="email"
                                    placeholder="tu@email.com"
                                    autoComplete="email"
                                    disabled={isPending}
                                    aria-invalid={fieldState.invalid}
                                    className={authInputClass}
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
                        {isPending ? "Enviando..." : "Enviarme el enlace"}
                    </Button>

                    <Link href="/login" className="w-fit text-sm text-white/80 underline underline-offset-4 hover:text-white">
                        Volver a ingresar
                    </Link>
                </FieldGroup>
            </form>
        </div>
    )
}