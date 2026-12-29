'use client'

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { loginSchema, LoginValues } from "@/features/schemas/accounts/login.schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight01Icon, EyeIcon, EyeOffIcon, LoaderIcon, LockIcon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { loginUserAction } from "@/features/actions/auth/login.action"
import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/providers/AuthProvider"
import Image from "next/image"
import { GoogleButton } from "../googleAuth/GoogleButton"
import { AuthSplitLayout } from "../AuthSplitLayout"
import {
    authLightErrorClass,
    authLightIconClass,
    authLightInputGroupClass,
    authLightLabelClass,
} from "../styles/auth-light-styles"

//- Ajustá estas dos rutas a tus archivos reales
const LOGIN_IMAGE = "/images/auth/montacarga.png"
const LOGO_SRC = "/images/logos/simbolo-claro.png"

type Props = {
    /** Ruta a la que volver después de ingresar (la agrega proxy.ts como ?next=) */
    next?: string
}

//- Solo rutas internas: "//evil.com" o "https://..." serían un redirect abierto
const safeNext = (next?: string) =>
    next && next.startsWith('/') && !next.startsWith('//') ? next : '/'

export const LoginFormApp = ({ next }: Props) => {

    const { setUser } = useAuth()

    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [showPassword, setShowPassword] = useState(false)

    const form = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        mode: "onTouched",
        defaultValues: {
            email: "",
            password: "",
        },
    })

    function onSubmit(values: LoginValues) {
        startTransition(async () => {
            try {
                const res = await loginUserAction(values)

                if (!res.ok) {
                    toast.add({ type: "error", description: res.message })
                    return
                }

                setUser(res.user)
                toast.add({ type: "success", description: "Login exitoso" })

                router.push(safeNext(next))
                router.refresh()
            } catch {
                toast.add({ type: "error", description: "Ocurrió un error inesperado" })
            }
        })
    }

    return (
        <AuthSplitLayout image={LOGIN_IMAGE}>

            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <FieldGroup>

                    {/* Marca + encabezado */}
                    <div className="flex flex-col gap-5">
                        <div className="flex items-center gap-2.5">
                            <Image
                                src={LOGO_SRC}
                                alt=""
                                width={36}
                                height={36}
                                priority
                                className="size-9 shrink-0"
                            />
                            <span className="text-xl font-bold tracking-wide text-stone-900">
                                COR<span className="text-lime-600">BENCH</span>
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-stone-900">
                                Iniciar sesión
                            </h1>
                            <p className="text-lg font-medium leading-snug text-stone-500">
                                Accedé a tu cuenta
                            </p>
                        </div>
                    </div>

                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">Email</FieldLabel>
                                <InputGroup className={authLightInputGroupClass}>
                                    <InputGroupAddon align="inline-start" className={authLightIconClass}>
                                        <HugeiconsIcon icon={Mail01Icon} size={20} strokeWidth={1.7} />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        {...field}
                                        id={field.name}
                                        type="email"
                                        placeholder="Correo electrónico"
                                        autoComplete="email"
                                        disabled={isPending}
                                        aria-invalid={fieldState.invalid}
                                        className="text-stone-900 placeholder:text-stone-400"
                                    />
                                </InputGroup>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authLightErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="password"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">Contraseña</FieldLabel>
                                <InputGroup className={authLightInputGroupClass}>
                                    <InputGroupAddon align="inline-start" className={authLightIconClass}>
                                        <HugeiconsIcon icon={LockIcon} size={20} strokeWidth={1.7} />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        {...field}
                                        id={field.name}
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Contraseña"
                                        autoComplete="current-password"
                                        disabled={isPending}
                                        aria-invalid={fieldState.invalid}
                                        className="text-stone-900 placeholder:text-stone-400"
                                    />
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            type="button"
                                            size="icon-xs"
                                            className="text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
                                            onClick={() => setShowPassword((v) => !v)}
                                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                        >
                                            <HugeiconsIcon icon={showPassword ? EyeOffIcon : EyeIcon} />
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                </InputGroup>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authLightErrorClass} />}
                            </Field>
                        )}
                    />

                    <div className="-mt-1 flex justify-end">
                        <Link
                            href="/olvide-contrasena"
                            className="text-xs font-medium text-teal-800 underline-offset-4 hover:text-teal-950 hover:underline"
                        >
                            ¿Olvidaste tu contraseña?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        className="h-12 w-full rounded-xl bg-brand text-base font-semibold text-brand-foreground hover:bg-brand-hover"
                        disabled={isPending}
                    >
                        {isPending && <HugeiconsIcon icon={LoaderIcon} className="mr-2 size-4 animate-spin" />}
                        {isPending ? "Ingresando..." : "Iniciar sesión"}
                        {!isPending && <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 size-5" />}
                    </Button>

                    <div className="flex items-center gap-3 text-xs text-stone-500">
                        <span className="h-px flex-1 bg-stone-200" />
                        o continuá con
                        <span className="h-px flex-1 bg-stone-200" />
                    </div>

                    <GoogleButton next={next} />

                    <p className="text-center text-sm text-stone-600">
                        ¿Todavía no tenés cuenta?{" "}
                        <Link
                            href="/registrarme"
                            className="font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950"
                        >
                            Registrate
                        </Link>
                    </p>

                </FieldGroup>
            </form>

        </AuthSplitLayout>
    )
}