import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminListingsService } from './admin-listings.service'
import { AdminListingsQueryDto } from './dto/admin-listings-query.dto'
import { AdminChangeListingStatusDto, AdminUpdateListingDto } from './dto/admin-listing.dto'

@Controller('admin/listings')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminListingsController {

    constructor(private readonly service: AdminListingsService) { }

    @Get()
    findAll(@Query() query: AdminListingsQueryDto) {
        return this.service.findAll(query)
    }

    //- Rutas fijas antes que ":id"
    @Post('seller/:sellerId/pause')
    @HttpCode(200)
    pauseBySeller(@Param('sellerId', ParseUUIDPipe) sellerId: string) {
        return this.service.pauseBySeller(sellerId)
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.service.findOne(id)
    }

    //- Firma para subir fotos directo a Cloudinary (carpeta del vendedor dueño)
    @Post(':id/images/signature')
    @HttpCode(200)
    imageSignature(@Param('id') id: string) {
        return this.service.imageSignature(id)
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: AdminUpdateListingDto) {
        return this.service.update(id, dto)
    }

    @Patch(':id/status')
    changeStatus(@Param('id') id: string, @Body() dto: AdminChangeListingStatusDto) {
        return this.service.changeStatus(id, dto.status)
    }

    @Post(':id/feature')
    @HttpCode(200)
    feature(@Param('id') id: string) {
        return this.service.feature(id)
    }

    @Delete(':id/feature')
    unfeature(@Param('id') id: string) {
        return this.service.unfeature(id)
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.service.remove(id)
    }
}