import { Transform } from 'class-transformer'
import { IsBoolean, IsEnum, IsIn, IsISO8601, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator'
import { SubscriptionStatus } from '@prisma/client'
import { PaginationDto } from 'src/common/dto/pagination.dto'

const toArray = ({ value }: { value: unknown }) =>
    Array.isArray(value) ? value : value ? [value] : undefined

const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value)

export class AdminSubscriptionsQueryDto extends PaginationDto {

    //- Busca por nombre o email del vendedor
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
    @IsString()
    @MaxLength(80)
    q?: string

    @IsOptional()
    @Transform(toArray)
    @IsEnum(SubscriptionStatus, { each: true, message: 'Estado inválido' })
    status?: SubscriptionStatus[]

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['yes', 'no'])
    complimentary?: 'yes' | 'no'

    //- Activas que vencen en los próximos 7 días
    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['yes'])
    expiring?: 'yes'

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['newest', 'expires_asc'])
    sort?: 'newest' | 'expires_asc'
}

export class UpdateSubscriptionDto {
    @IsOptional()
    @IsUUID()
    planId?: string

    //- Fecha ISO. null = sin vencimiento. Sin el campo = no se toca
    @IsOptional()
    @IsISO8601()
    expiresAt?: string | null

    @IsOptional()
    @IsBoolean()
    isComplimentary?: boolean
}

export class ReactivateSubscriptionDto {
    @IsOptional()
    @IsISO8601()
    expiresAt?: string | null
}