import { Transform, Type } from 'class-transformer'
import {
    ArrayMaxSize,
    IsArray,
    IsEnum, IsIn, IsInt, IsNumber, IsObject, IsOptional, IsPositive, IsString,
    Max, MaxLength, Min, MinLength, ValidateIf,
    ValidateNested,
} from 'class-validator'
import { ListingOperation, MachineCondition, RentPeriod } from '@prisma/client'
import { MACHINE_TYPES } from 'src/common/constants/machine-types'
import { SELLER_COUNTRIES } from 'src/common/constants/seller.constants'
import { MAX_LISTING_IMAGES } from 'src/common/constants/listing.constants'
import { ListingImageInputDto } from './listing-image-input.dto'


const trim = () =>
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))

const MAX_YEAR = new Date().getFullYear() + 1

export class CreateListingDto {

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(MAX_LISTING_IMAGES, { message: `Máximo ${MAX_LISTING_IMAGES} fotos` })
    @ValidateNested({ each: true })
    @Type(() => ListingImageInputDto)
    newImages?: ListingImageInputDto[]

    @trim()
    @IsString()
    @MinLength(5, { message: 'Mínimo 5 caracteres' })
    @MaxLength(120, { message: 'Máximo 120 caracteres' })
    title: string

    @IsEnum(ListingOperation, { message: 'Operación inválida' })
    operation: ListingOperation

    //- En venta se descarta lo que venga; en alquiler es obligatorio
    @Transform(({ value, obj }: { value: RentPeriod; obj: CreateListingDto }) =>
        obj.operation === ListingOperation.RENT ? value : undefined,
    )
    @ValidateIf((o: CreateListingDto) => o.operation === ListingOperation.RENT)
    @IsEnum(RentPeriod, { message: 'Elegí el período de alquiler' })
    rentPeriod?: RentPeriod

    @IsIn(MACHINE_TYPES, { message: 'Elegí un tipo de máquina válido' })
    machineType: string

    @IsEnum(MachineCondition, { message: 'Condición inválida' })
    condition: MachineCondition

    @Type(() => Number)
    @IsInt({ message: 'Año inválido' })
    @Min(1900, { message: 'Año inválido' })
    @Max(MAX_YEAR, { message: 'Año inválido' })
    year: number

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'Las horas deben ser un número entero' })
    @Min(0, { message: 'Las horas no pueden ser negativas' })
    @Max(200_000, { message: 'Cantidad de horas inválida' })
    hours?: number

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'La potencia debe ser un número entero' })
    @Min(1, { message: 'La potencia debe ser mayor a 0' })
    @Max(5_000, { message: 'Potencia inválida' })
    horsepower?: number

    //- Datos extra según el tipo de máquina. Cada clave y rango se valida en el service (sanitizeSpecs)
    @IsOptional()
    @IsObject({ message: 'Datos adicionales inválidos' })
    specs?: Record<string, unknown>

    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
    @IsIn(SELLER_COUNTRIES, { message: 'País inválido' })
    country: string

    //- Opcional: sin precio se muestra "Precio a consultar". Decimal(12,2): hasta 9.999.999.999,99 y 2 decimales
    @IsOptional()
    @Type(() => Number)
    @IsNumber(
        { allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 },
        { message: 'Precio inválido (máximo 2 decimales)' },
    )
    @IsPositive({ message: 'El precio debe ser mayor a 0' })
    @Max(9_999_999_999.99, { message: 'El precio es demasiado alto' })
    price?: number | null

    //- Opcional: vacío = sin descripción
    @IsOptional()
    @Transform(({ value }) => {
        if (typeof value !== 'string') return value
        const text = value.trim()
        return text === '' ? null : text
    })
    @IsString()
    @MinLength(10, { message: 'Mínimo 10 caracteres' })
    @MaxLength(5000, { message: 'Máximo 5000 caracteres' })
    description?: string | null

    @trim()
    @IsString()
    @MinLength(2, { message: 'Ingresá la ubicación' })
    @MaxLength(120, { message: 'Máximo 120 caracteres' })
    location: string
}