"use client"

import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
// import { sendContactAction } from "@/features/actions/public/contact/send-contact.action"
import { authErrorClass, authInputClass, authLabelClass } from "@/features/components/auth/styles/auth-styles"
import { contactSchema, type ContactValues } from "@/features/schemas/contact/contact.schema"
import FoldSend from "@/components/FoldSend"
import { sendContactAction } from "@/features/actions/public/contact/send-contact.action"

const textareaClass = `${authInputClass} min-h-32 w-full resize-y rounded-md border px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-3`

const DEFAULT_VALUES: ContactValues = {
    name: "",
    email: "",
    phone: "",
    message: "",
    ref_code: false,
}

export function ContactUsForm() {

    const [sent, setSent] = useState(false)

    const form = useForm<ContactValues>({
        resolver: zodResolver(contactSchema),
        mode: "onTouched",
        defaultValues: DEFAULT_VALUES,
    })

    //- FoldSend anima según lo que pase acá: si termina bien, éxito; si lanza un error, reintento
    async function handleSend() {
        setSent(false)

        //- Si falta algún dato se marcan los campos y el botón ofrece reintentar
        const valid = await form.trigger()
        if (!valid) throw new Error("Formulario incompleto")

        const res = await sendContactAction(form.getValues())

        if (!res.ok) {
            toast.add({ type: "error", description: res.message })
            throw new Error(res.message)
        }

        form.reset(DEFAULT_VALUES)
        setSent(true)
    }

    return (
        <div className="rounded-sm bg-primary p-6 text-white md:p-8">
            <span className="block w-fit border-l-2 border-brand pl-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
                Escribinos
            </span>
            <h3 className="mt-3 text-xl font-semibold leading-tight">Contacto con Corbench</h3>

            {/* El envío lo maneja el botón: acá solo se evita que Enter recargue la página */}
            <form onSubmit={(e) => e.preventDefault()} noValidate className="mt-5">
                <FieldGroup>

                    {/* Campo trampa: fuera de pantalla, sin foco y ignorado por lectores de pantalla */}
                    <div aria-hidden className="absolute -left-2499.75 h-0 w-0 overflow-hidden">
                        <input type="checkbox" tabIndex={-1} autoComplete="off" {...form.register("ref_code")} />
                    </div>

                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="contact-name" className={authLabelClass}>Nombre</FieldLabel>
                                <Input
                                    {...field}
                                    id="contact-name"
                                    autoComplete="name"
                                    placeholder="Tu nombre"
                                    required
                                    aria-invalid={fieldState.invalid}
                                    className={authInputClass}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="contact-email" className={authLabelClass}>Email</FieldLabel>
                                <Input
                                    {...field}
                                    id="contact-email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    placeholder="tu@email.com"
                                    required
                                    aria-invalid={fieldState.invalid}
                                    className={authInputClass}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="phone"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="contact-phone" className={authLabelClass}>Teléfono</FieldLabel>
                                <Input
                                    {...field}
                                    id="contact-phone"
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel"
                                    placeholder="+598 99 123 456"
                                    required
                                    aria-invalid={fieldState.invalid}
                                    className={authInputClass}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="message"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="contact-message" className={authLabelClass}>Mensaje</FieldLabel>
                                <textarea
                                    {...field}
                                    id="contact-message"
                                    rows={5}
                                    maxLength={1000}
                                    required
                                    aria-invalid={fieldState.invalid}
                                    className={textareaClass}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} className={authErrorClass} />}
                            </Field>
                        )}
                    />

                    <FieldDescription className="text-xs text-white/55">
                        Todos los campos son obligatorios. Te respondemos al email que dejes.
                    </FieldDescription>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <FoldSend
                            onSend={handleSend}
                            label="Enviar mensaje"
                            pendingLabel="Enviando"
                            successLabel="Enviado"
                            retryLabel="Reintentar"
                            background="#a3e635"
                            color="#042f2e"
                            successColor="#14532d"
                            errorColor="#b91c1c"
                            width={200}
                            height={52}
                            radius={6}
                        />

                        {sent && (
                            <p role="status" className="text-sm text-lime-300">
                                Recibimos tu mensaje. Te vamos a responder a tu email.
                            </p>
                        )}
                    </div>

                </FieldGroup>
            </form>
        </div>
    )
}