import { Transform } from 'class-transformer'
import { IsEnum, IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator'
import { ListingOperation, ListingStatus } from '@prisma/client'
import { PaginationDto } from 'src/common/dto/pagination.dto'
import { SELLER_COUNTRIES } from 'src/common/constants/seller.constants'

export const ADMIN_LISTING_SORTS = ['newest', 'oldest', 'price_asc', 'price_desc'] as const
export type AdminListingsSort = (typeof ADMIN_LISTING_SORTS)[number]

const toArray = ({ value }: { value: unknown }) =>
    Array.isArray(value) ? value : value ? [value] : undefined

const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value)

export class AdminListingsQueryDto extends PaginationDto {

    //- Busca por título, slug, nombre del vendedor o email del vendedor
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
    @IsString()
    @MaxLength(80)
    q?: string

    @IsOptional()
    @Transform(toArray)
    @IsEnum(ListingStatus, { each: true, message: 'Estado inválido' })
    status?: ListingStatus[]

    @IsOptional()
    @Transform(toArray)
    @IsEnum(ListingOperation, { each: true, message: 'Operación inválida' })
    operation?: ListingOperation[]

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(['yes', 'no'])
    featured?: 'yes' | 'no'

    //- id del vendedor (Seller.id)
    @IsOptional()
    @Transform(emptyToUndefined)
    @IsUUID()
    seller?: string

    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() || undefined : value))
    @IsIn(SELLER_COUNTRIES, { message: 'País inválido' })
    country?: string

    @IsOptional()
    @Transform(emptyToUndefined)
    @IsIn(ADMIN_LISTING_SORTS)
    sort?: AdminListingsSort
}