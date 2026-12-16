"use client"

import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { MACHINE_GROUPS } from "@/features/constants/products/type-machine.constant"
import { getSpecProfile, SPEC_FIELDS, type SpecField } from "@/features/constants/products/machine-specs.constant"
import { LIST_COUNTRIES } from "@/features/constants/countries/countries"
import {
  listingFormSchema,
  type CreateListingPayload,
  type ListingFormInput,
  type ListingFormValues,
} from "@/features/schemas/listings/listing.schema"
import { SegmentedControl } from "./SegmentedControl"
import { FormSection } from "./form-section"
import {
  CONDITION_OPTIONS,
  OPERATION_OPTIONS, RENT_PERIOD_OPTIONS, RENT_PERIOD_UNIT,
} from "@/features/constants/listings/listings.constants"
import { ImagesChange, ListingImagesField } from "@/features/components/dashboard/listings/form/ListingImagesField"

const DESCRIPTION_MAX = 5000

type MachineOption = { value: string; label: string }
type MachineGroup = { value: string; items: MachineOption[] }

//- Grupos para el combobox: Base UI espera { value, items } para agrupar y filtrar
const MACHINE_COMBO_GROUPS: MachineGroup[] = MACHINE_GROUPS.map((group) => ({
  value: group.label,
  items: group.items.map((item) => ({ value: item.value, label: item.label })),
}))

//- Lista plana para encontrar el ítem seleccionado a partir del valor del form
const MACHINE_FLAT_ITEMS: MachineOption[] = MACHINE_COMBO_GROUPS.flatMap((group) => group.items)

//- Valor que representa "sin especificar" en los selects de datos extra
const NONE = "__none__"

function specSelectItems(spec: SpecField): MachineOption[] {
  const options =
    spec.kind === "select"
      ? [...spec.options]
      : [{ value: "true", label: "Sí" }, { value: "false", label: "No" }]

  return [{ value: NONE, label: "Sin especificar" }, ...options]
}

//- El form no sabe de Server Actions ni de rutas: informa el resultado y listo
export type ListingSubmitResult = { ok: true } | { ok: false; message: string }

type ListingFormProps = {
  onSubmit: (payload: CreateListingPayload) => Promise<ListingSubmitResult>
  defaultLocation?: string
  defaultCountry?: string
  /** Al editar, trae los datos de la publicación */
  defaultValues?: Partial<ListingFormInput>
  submitLabel?: string
  submittingLabel?: string
  existingImages?: { id: string; publicId: string }[]
}

export function ListingFormApp({
  onSubmit,
  defaultLocation,
  defaultCountry,
  defaultValues,
  submitLabel = "Publicar",
  submittingLabel = "Publicando…",
  existingImages
}: ListingFormProps) {

  //- true tras un alta exitosa: mantiene el botón apagado mientras se navega (evita un doble envío)
  const [done, setDone] = useState(false)

  const [images, setImages] = useState<ImagesChange>({ uploaded: [], removeIds: [], uploading: false })

  const form = useForm<ListingFormInput, unknown, ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    mode: "onTouched",
    defaultValues: {
      operation: "SALE",
      rentPeriod: undefined,
      machineType: "",
      title: "",
      condition: "USED",
      year: "",
      hours: "",
      horsepower: "",
      specs: {},
      price: "",
      description: "",
      country: defaultCountry ?? "",
      location: defaultLocation ?? "",
      ...defaultValues,
    },
  })

  const { control, formState } = form

  const operation = useWatch({ control, name: "operation" })
  const rentPeriod = useWatch({ control, name: "rentPeriod" })
  const description = useWatch({ control, name: "description" })
  const machineType = useWatch({ control, name: "machineType" })

  //- Qué datos pide este tipo de máquina (horas, potencia y campos propios)
  const profile = getSpecProfile(machineType)

  const isRent = operation === "RENT"
  const busy = formState.isSubmitting || done

  async function submit(values: ListingFormValues) {
    //- Si todavía hay fotos subiéndose, se espera: guardar ahora dejaría la publicación sin ellas
    if (images.uploading) {
      form.setError("root", { message: "Esperá a que terminen de subir las fotos." })
      return
    }

    try {
      const result = await onSubmit({
        ...values,
        rentPeriod: values.operation === "RENT" ? values.rentPeriod : undefined,
        newImages: images.uploaded,
        //- Solo al editar: el alta no acepta este campo
        ...(existingImages ? { removeImageIds: images.removeIds } : {}),
      })

      if (!result.ok) {
        form.setError("root", { message: result.message })
        return
      }

      setDone(true)
    } catch {
      form.setError("root", { message: "No pudimos crear la publicación. Probá de nuevo." })
    }
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="w-full">
      {/* Un fieldset deshabilitado apaga todos los controles mientras se envía */}
      <fieldset disabled={busy} className="m-0 min-w-0 space-y-6 border-0 p-0">

        {/* Tipo de publicación */}
        <FormSection
          title="Tipo de publicación"
          description="Elegí si vendés o alquilás la máquina."
        >
          <Controller
            name="operation"
            control={control}
            render={({ field }) => (
              <Field>
                <FieldLabel>Operación</FieldLabel>
                <SegmentedControl
                  ariaLabel="Operación"
                  options={OPERATION_OPTIONS}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value)
                    if (value === "SALE") {
                      form.setValue("rentPeriod", undefined)
                      form.clearErrors("rentPeriod")
                    }
                  }}
                />
              </Field>
            )}
          />

          {isRent && (
            <Controller
              name="rentPeriod"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Período de alquiler</FieldLabel>
                  <SegmentedControl
                    ariaLabel="Período de alquiler"
                    options={RENT_PERIOD_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          )}
        </FormSection>

        {/* Tipo de máquina */}
        <FormSection title="Datos de la máquina">
          <Controller
            name="machineType"
            control={control}
            render={({ field, fieldState }) => {
              const selected = MACHINE_FLAT_ITEMS.find((item) => item.value === field.value) ?? null

              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="machineType">Tipo de máquina</FieldLabel>
                  <Combobox
                    items={MACHINE_COMBO_GROUPS}
                    value={selected}
                    onValueChange={(item) => field.onChange(item?.value ?? "")}
                  >
                    <ComboboxInput
                      id="machineType"
                      placeholder="Buscá o elegí una categoría"
                      aria-invalid={fieldState.invalid}
                      onBlur={field.onBlur}
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>No encontramos esa categoría.</ComboboxEmpty>
                      <ComboboxList>
                        {(group: MachineGroup) => (
                          <ComboboxGroup key={group.value} items={group.items}>
                            <ComboboxLabel>{group.value}</ComboboxLabel>
                            <ComboboxCollection>
                              {(item: MachineOption) => (
                                <ComboboxItem key={item.value} value={item}>
                                  {item.label}
                                </ComboboxItem>
                              )}
                            </ComboboxCollection>
                          </ComboboxGroup>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )
            }}
          />

          <Controller
            name="title"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="title">Título</FieldLabel>
                <Input
                  {...field}
                  id="title"
                  placeholder="Ej: John Deere 6155J con pala frontal"
                  maxLength={120}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="condition"
            control={control}
            render={({ field }) => (
              <Field>
                <FieldLabel>Condición</FieldLabel>
                <SegmentedControl
                  ariaLabel="Condición"
                  options={CONDITION_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                />
              </Field>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <Controller
              name="year"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="year">Año</FieldLabel>
                  <Input
                    {...field}
                    id="year"
                    inputMode="numeric"
                    placeholder="2019"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {profile.hours && (
              <Controller
                name="hours"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="hours">
                      {profile.hours?.label} <span className="text-muted-foreground">(opcional)</span>
                    </FieldLabel>
                    <Input
                      {...field}
                      id="hours"
                      inputMode="numeric"
                      placeholder="3200"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            {profile.horsepower && (
              <Controller
                name="horsepower"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="horsepower">
                      {profile.horsepower?.label} <span className="text-muted-foreground">(opcional)</span>
                    </FieldLabel>
                    <Input
                      {...field}
                      id="horsepower"
                      inputMode="numeric"
                      placeholder="155"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}
          </div>

          {/* Datos propios del tipo de máquina elegido */}
          {profile.fields.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-3">
              {profile.fields.map((key) => {
                const spec: SpecField = SPEC_FIELDS[key]

                return (
                  <Controller
                    key={key}
                    name={`specs.${key}` as const}
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`spec-${key}`}>
                          {spec.label} <span className="text-muted-foreground">(opcional)</span>
                        </FieldLabel>

                        {spec.kind === "int" || spec.kind === "decimal" ? (
                          <div className="relative">
                            <Input
                              id={`spec-${key}`}
                              name={field.name}
                              ref={field.ref}
                              value={field.value ?? ""}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              inputMode={spec.kind === "int" ? "numeric" : "decimal"}
                              placeholder={spec.placeholder}
                              className={spec.unit ? "pr-14" : undefined}
                              aria-invalid={fieldState.invalid}
                            />
                            {spec.unit && (
                              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground">
                                {spec.unit}
                              </span>
                            )}
                          </div>
                        ) : (
                          <Select
                            items={specSelectItems(spec)}
                            value={field.value || NONE}
                            onValueChange={(value) => field.onChange(!value || value === NONE ? "" : value)}
                          >
                            <SelectTrigger
                              id={`spec-${key}`}
                              className="w-full"
                              aria-invalid={fieldState.invalid}
                              onBlur={field.onBlur}
                            >
                              <SelectValue placeholder="Sin especificar" />
                            </SelectTrigger>
                            <SelectContent>
                              {specSelectItems(spec).map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}

                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                )
              })}
            </div>
          )}
        </FormSection>

        {/* Precio */}
        <FormSection title="Precio">

          <Controller
            name="price"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="price">
                  {isRent ? "Precio de alquiler" : "Precio de venta"}{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </FieldLabel>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-muted-foreground">
                    US$
                  </span>
                  <Input
                    {...field}
                    id="price"
                    inputMode="decimal"
                    placeholder="78500"
                    className="pl-14"
                    aria-invalid={fieldState.invalid}
                  />
                </div>
                <FieldDescription>
                  En dólares (USD){isRent && rentPeriod ? ` · Por ${RENT_PERIOD_UNIT[rentPeriod]}` : ""}. Si lo dejás vacío, se mostrará «Precio a consultar».
                </FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FormSection>

        <FormSection title="Fotos" description="Subí hasta 10 fotos. La primera es la portada de la publicación.">
          <ListingImagesField existing={existingImages} onChange={setImages} />
        </FormSection>

        {/* Descripción y ubicación */}
        <FormSection title="Descripción y ubicación">
          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="description">Descripción<span className="text-muted-foreground">(opcional)</span></FieldLabel>
                <Textarea
                  {...field}
                  id="description"
                  rows={6}
                  maxLength={DESCRIPTION_MAX}
                  placeholder="Estado general, mantenimiento, accesorios incluidos, motivo de venta..."
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription className="text-right tabular-nums">
                  {description.length}/{DESCRIPTION_MAX}
                </FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Controller
              name="country"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="country">País de la máquina</FieldLabel>
                  <Select
                    items={LIST_COUNTRIES}
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="country"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                      onBlur={field.onBlur}
                    >
                      <SelectValue placeholder="Elegí un país" />
                    </SelectTrigger>
                    <SelectContent>
                      {LIST_COUNTRIES.map((country) => (
                        <SelectItem key={country.value} value={country.value}>
                          {country.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="location"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="location">Ciudad o zona</FieldLabel>
                  <Input
                    {...field}
                    id="location"
                    placeholder="Durazno"
                    maxLength={120}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </FormSection>

        {formState.errors.root && (
          <p
            role="alert"
            className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {formState.errors.root.message}
          </p>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={busy || images.uploading}
            className="rounded-sm bg-teal-900 px-6 text-white hover:bg-teal-800"
          >
            {images.uploading ? "Subiendo fotos…" : busy ? submittingLabel : submitLabel}
          </Button>
        </div>

      </fieldset>
    </form>
  )
}