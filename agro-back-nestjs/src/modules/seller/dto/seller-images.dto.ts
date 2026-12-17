import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator'

//- Prueba de que la imagen se subió de verdad a Cloudinary (la misma que usan las fotos de publicaciones)
export class ProfileImageProofDto {
    @IsString()
    @MaxLength(200)
    publicId: string

    @IsInt()
    @Min(1)
    version: number

    @IsString()
    @MaxLength(100)
    signature: string
}

//- undefined = no se toca · null = se quita · objeto = se reemplaza
export class UpdateSellerImagesDto {
    @IsOptional()
    @ValidateNested()
    @Type(() => ProfileImageProofDto)
    logo?: ProfileImageProofDto | null

    @IsOptional()
    @ValidateNested()
    @Type(() => ProfileImageProofDto)
    banner?: ProfileImageProofDto | null
}