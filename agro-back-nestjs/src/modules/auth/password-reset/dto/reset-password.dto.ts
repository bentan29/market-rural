import { IsString, Length, MaxLength, MinLength } from 'class-validator'

export class ResetPasswordDto {
    @IsString()
    @Length(43, 43) // 32 bytes en base64url
    token: string

    //- 72: bcrypt ignora lo que pase de 72 bytes
    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string
}