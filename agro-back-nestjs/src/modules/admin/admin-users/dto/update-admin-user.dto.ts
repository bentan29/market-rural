import { Transform } from 'class-transformer'
import { IsBoolean, IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))

export class UpdateAdminUserDto {

    @IsOptional()
    @trim()
    @IsString()
    @MinLength(2, { message: 'Mínimo 2 caracteres' })
    @MaxLength(80, { message: 'Máximo 80 caracteres' })
    fullName?: string

    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsEmail({}, { message: 'Email inválido' })
    @MaxLength(120)
    email?: string
}

export class SetUserActiveDto {
    @IsBoolean()
    isActive: boolean
}