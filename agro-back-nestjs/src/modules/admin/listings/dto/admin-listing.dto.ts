import { OmitType } from '@nestjs/mapped-types'
import { ListingStatus } from '@prisma/client'
import { IsEnum } from 'class-validator'
import { UpdateListingDto } from 'src/modules/listings/dto/update-listing.dto'

//- Igual que la edición del vendedor, pero sin subir fotos nuevas (esas firmas son de cada vendedor)
// export class AdminUpdateListingDto extends OmitType(UpdateListingDto, ['newImages'] as const) { }

export class AdminUpdateListingDto extends UpdateListingDto { }

export class AdminChangeListingStatusDto {
    @IsEnum(ListingStatus, { message: 'Estado inválido' })
    status: ListingStatus
}