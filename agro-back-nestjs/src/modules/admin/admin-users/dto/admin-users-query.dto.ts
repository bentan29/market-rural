import { Transform } from 'class-transformer'
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator'
import { Role } from '@prisma/client'
import { PaginationDto } from 'src/common/dto/pagination.dto'

const toArray = ({ value }: { value: unknown }) =>
    Array.isArray(value) ? value : value ? [value] : undefined

const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value)

export class AdminUsersQueryDto extends PaginationDto {

    //- Busca por email, nombre o nombre del vendedor
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
    @IsString()
    @MaxLength(80)
    q?: string

    @IsOptional()
    @Transform(toArray)
    @IsEnum(Role, { each: true, message: 'Rol inválido' })
    role?: Role[]

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['active', 'blocked'])
    status?: 'active' | 'blocked'

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['verified', 'unverified'])
    verified?: 'verified' | 'unverified'

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['newest', 'oldest'])
    sort?: 'newest' | 'oldest'
}