import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'

//---- Sessiones de usuarios
export class AdminSessionsQueryDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    q?: string

    @IsOptional()
    @IsString()
    userId?: string

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number

}