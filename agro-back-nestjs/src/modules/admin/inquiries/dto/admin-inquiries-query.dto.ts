import { Type } from 'class-transformer'
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'

export class AdminInquiriesQueryDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    q?: string

    @IsOptional()
    @IsString()
    listingId?: string

    @IsOptional()
    @IsString()
    sellerId?: string

    @IsOptional()
    @IsIn(['all', 'unread', 'failed'])
    filter?: 'all' | 'unread' | 'failed'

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