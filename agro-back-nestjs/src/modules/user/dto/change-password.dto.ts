import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
    @IsString()
    @MinLength(1)
    @MaxLength(72)
    currentPassword: string;

    //- bcrypt solo usa los primeros 72 bytes: por eso el máximo
    @IsString()
    @MinLength(8)
    @MaxLength(72)
    newPassword: string;
}