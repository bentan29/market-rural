'use client'

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { registerSchema, RegisterUseValues } from "@/features/schemas/accounts/register.schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight01Icon, EyeIcon, EyeOffIcon, LoaderIcon, LockIcon, Mail01Icon, UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { registerUserAction } from "@/features/actions/auth/register.action"
import { toast } from "@/components/ui/toast"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { GoogleButton } from "../googleAuth/GoogleButton"
import { AuthSplitLayout } from "../AuthSplitLayout"
import {
    authLightErrorClass,
    authLightIconClass,
    authLightInputGroupClass,
} from "../styles/auth-light-styles"

//- Ajustá estas dos rutas a tus archivos reales (si no tenés otra imagen, usá la del montacargas)
const REGISTER_IMAGE = "/images/auth/excavadora.png"
const LOGO_SRC = "/images/logos/simbolo-claro.png"

export const RegisterFormApp = () => {

    const [isPending, startTransition] = useTransition()
    const [showPassword, setShowPassword] = useState(false)

    const router = useRouter()

    const form = useForm<RegisterUseValues>({
        resolver: zodResolver(registerSchema),
        mode: "onTouched",
        defaultValues: {
            fullName: "",
            email: "",
            password: "",
            confirmPassword: "",
            acceptTerms: false,
        }
    })

    const onSubmit = (data: RegisterUseValues) => {
        startTransition(async () => {
            try {
                const res = await registerUserAction(data)

                if (!res?.ok) {
                    toast.add({ type: "error", description: res?.message ?? "No pudimos crear la cuenta" })
                    return
                }

                toast.add({ type: "success", description: "Cuenta creada" })

                router.push('/login')

            } catch {
                toast.add({ type: "error", description: "Ocurrió un error inesperado" })
            }
        })
    }

    return (
        <AuthSplitLayout image={REGISTER_IMAGE}>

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
                                Crear cuenta
                            </h1>
                            <p className="text-lg font-medium leading-snug text-stone-500">
                                Sumate al marketplace de maquinarias
                            </p>
                        </div>
                    </div>

                    <Controller
                        name="fullName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">Nombre completo</FieldLabel>
                                <InputGroup className={authLightInputGroupClass}>
                                    <InputGroupAddon align="inline-start" className={authLightIconClass}>
                                        <HugeiconsIcon icon={UserIcon} size={20} strokeWidth={1.7} />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        {...field}
                                        id={field.name}
                                        placeholder="Nombre completo"
                                        autoComplete="name"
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
                                        autoComplete="new-password"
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
                                <FieldDescription className="text-xs text-stone-500">
                                    Mínimo 8 caracteres, con mayúscula, minúscula y número.
                                </FieldDescription>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authLightErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="confirmPassword"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">Confirmar contraseña</FieldLabel>
                                <InputGroup className={authLightInputGroupClass}>
                                    <InputGroupAddon align="inline-start" className={authLightIconClass}>
                                        <HugeiconsIcon icon={LockIcon} size={20} strokeWidth={1.7} />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        {...field}
                                        id={field.name}
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Confirmar contraseña"
                                        autoComplete="new-password"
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
                        name="acceptTerms"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                                <Checkbox
                                    id={field.name}
                                    name={field.name}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    disabled={isPending}
                                    aria-invalid={fieldState.invalid}
                                    className="border-stone-300 data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-white"
                                />
                                <div className="grid gap-1">
                                    <FieldLabel htmlFor={field.name} className="text-sm font-normal text-stone-600">
                                        Acepto los{" "}
                                        <Link href="/terminos" className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
                                            términos y condiciones
                                        </Link>
                                    </FieldLabel>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authLightErrorClass} />}
                                </div>
                            </Field>
                        )}
                    />

                    <Button
                        type="submit"
                        size="lg"
                        className="h-12 w-full rounded-xl bg-brand text-base font-semibold text-brand-foreground hover:bg-brand-hover"
                        disabled={isPending}
                    >
                        {isPending && <HugeiconsIcon icon={LoaderIcon} className="mr-2 size-4 animate-spin" />}
                        {isPending ? "Creando cuenta..." : "Crear cuenta"}
                        {!isPending && <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 size-5" />}
                    </Button>

                    <div className="flex items-center gap-3 text-xs text-stone-500">
                        <span className="h-px flex-1 bg-stone-200" />
                        o registrate con
                        <span className="h-px flex-1 bg-stone-200" />
                    </div>

                    <GoogleButton />
{/* 
                    <p className="text-center text-xs text-stone-500">
                        Al continuar con Google aceptás los{" "}
                        <Link href="/terminos" className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
                            términos y condiciones
                        </Link>
                        .
                    </p> */}

                    <p className="text-center text-sm text-stone-600">
                        ¿Ya tenés una cuenta?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950"
                        >
                            Iniciá sesión
                        </Link>
                    </p>

                </FieldGroup>
            </form>

        </AuthSplitLayout>
    )
}