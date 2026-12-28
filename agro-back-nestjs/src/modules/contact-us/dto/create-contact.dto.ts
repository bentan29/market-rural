import { Transform } from 'class-transformer'
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator'

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value)

export class CreateContactDto {
    @Transform(trim)
    @IsString({ message: 'Ingresá tu nombre' })
    @MinLength(2, { message: 'Ingresá tu nombre' })
    @MaxLength(80, { message: 'El nombre es demasiado largo' })
    name!: string

    @Transform(trim)
    @IsEmail({}, { message: 'Ingresá un email válido' })
    @MaxLength(120, { message: 'El email es demasiado largo' })
    email!: string

    @Transform(trim)
    @Matches(/^\+?[\d\s()-]{6,20}$/, { message: 'Ingresá un teléfono válido' })
    phone!: string

    @Transform(trim)
    @IsString({ message: 'Escribí tu mensaje' })
    @MinLength(10, { message: 'El mensaje es demasiado corto' })
    @MaxLength(1000, { message: 'El mensaje es demasiado largo' })
    message!: string

    //- Campo trampa anti-spam: una persona real lo deja vacío
    @IsOptional()
    @IsString()
    @MaxLength(200)
    company?: string
}