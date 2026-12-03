'use client'

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { authErrorClass, authInputClass, authLabelClass } from "@/features/components/auth/styles/auth-styles"
import { updateProfileAction } from "@/features/actions/private/user/update-profile.action"
import { profileSchema, ProfileValues } from "@/features/schemas/accounts/profile.schema"
import { useAuth } from "@/features/providers/AuthProvider"
import { cn } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { Controller, useForm } from "react-hook-form"

const readOnlyClass = cn(authInputClass, "cursor-default opacity-70")

type Props = {
    fullName: string
    email: string
    emailVerified: boolean
}

export const AccountProfileForm = ({ fullName, email, emailVerified }: Props) => {
    const { setUser } = useAuth()
    const router = useRouter()
    const [isPending, startTransition] = useTransition()

    const form = useForm<ProfileValues>({
        resolver: zodResolver(profileSchema),
        mode: "onTouched",
        defaultValues: { fullName },
    })

    function onSubmit(values: ProfileValues) {
        startTransition(async () => {
            const res = await updateProfileAction(values)

            if (!res.ok) {
                if (res.status === 401) {
                    router.push("/login?next=/cuenta/configuracion")
                    return
                }
                toast.add({ type: "error", description: res.message })
                return
            }

            //- El menú y el encabezado muestran el nombre nuevo sin recargar
            setUser(res.user)
            form.reset({ fullName: res.user.fullName ?? "" })
            toast.add({ type: "success", description: "Datos actualizados" })
            router.refresh()
        })
    }

    return (
        <div className="rounded-sm border border-white/15 bg-teal-950 p-6 text-white shadow-2xl md:p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <FieldGroup>

                    <div className="flex flex-col gap-4">
                        <span className="w-fit border-l-2 border-brand pl-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
                            Corbench · <span className="rounded-xs bg-brand px-2 py-0.5 text-white">Mi cuenta</span>
                        </span>
                        <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight">
                            Tus <span className="text-lime-400">datos.</span>
                        </h1>
                    </div>

                    <Controller
                        name="fullName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className={authLabelClass}>Nombre</FieldLabel>
                                <Input
                                    {...field}
                                    id={field.name}
                                    autoComplete="name"
                                    disabled={isPending}
                                    aria-invalid={fieldState.invalid}
                                    className={authInputClass}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    {/* <Field>
                        <FieldLabel htmlFor="email" className={authLabelClass}>Email</FieldLabel>
                        <Input id="email" value={email} readOnly className={readOnlyClass} />
                        <FieldDescription className="text-white/60">
                            {emailVerified ? (
                                <span className="text-lime-300">Verificado.</span>
                            ) : (
                                <>
                                    Sin verificar.{" "}
                                    <Link href="/verificar-email" className="text-lime-400 underline underline-offset-4 hover:text-lime-300">
                                        Verificarlo
                                    </Link>
                                    .
                                </>
                            )}{" "}
                            El email no se puede cambiar desde acá.
                        </FieldDescription>
                    </Field> */}

                    <Button
                        type="submit"
                        size="lg"
                        className="w-full bg-brand text-brand-foreground hover:bg-brand-hover"
                        disabled={isPending || !form.formState.isDirty}
                    >
                        {isPending && <HugeiconsIcon icon={LoaderIcon} className="mr-2 size-4 animate-spin" />}
                        {isPending ? "Guardando..." : "Guardar cambios"}
                    </Button>
                </FieldGroup>
            </form>
        </div>
    )
}