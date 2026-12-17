import { PartialType } from '@nestjs/mapped-types'
import { Transform, Type } from 'class-transformer'
import {
    ArrayMaxSize, IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString,
    Max, MaxLength, Min, MinLength,
} from 'class-validator'

export class CreatePlanDto {

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @MinLength(2, { message: 'Mínimo 2 caracteres' })
    @MaxLength(40, { message: 'Máximo 40 caracteres' })
    name: string

    //- Decimal(10,2)
    @Type(() => Number)
    @IsNumber({ allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 }, { message: 'Precio inválido (máximo 2 decimales)' })
    @Min(0, { message: 'El precio no puede ser negativo' })
    @Max(99_999_999)
    price: number

    @Type(() => Number)
    @IsInt({ message: 'Debe ser un número entero' })
    @Min(1, { message: 'Mínimo 1 publicación' })
    @Max(100_000)
    maxListings: number

    @Type(() => Number)
    @IsInt({ message: 'Debe ser un número entero' })
    @Min(0)
    @Max(100_000)
    maxFeatured: number

    //- Permite subir banner al perfil público
    @IsOptional()
    @IsBoolean()
    allowsBanner?: boolean

    @IsArray()
    @ArrayMaxSize(20, { message: 'Máximo 20 características' })
    @IsString({ each: true })
    @MaxLength(120, { each: true, message: 'Máximo 120 caracteres por característica' })
    features: string[]

    @IsOptional()
    @IsBoolean()
    isActive?: boolean
}

export class UpdatePlanDto extends PartialType(CreatePlanDto) { }