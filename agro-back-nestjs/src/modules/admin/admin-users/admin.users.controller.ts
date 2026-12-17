import { Body, Controller, Delete, Get, HttpCode, Param, ParseEnumPipe, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { GetUser } from 'src/core/decorators/get-user.decorator' // ← ajustá la ruta si tu GetUser está en otro archivo
import { AdminUsersQueryDto } from './dto/admin-users-query.dto'
import { SetUserActiveDto, UpdateAdminUserDto } from './dto/update-admin-user.dto'
import { AdminUsersService } from './admin.users.service'

enum SellerImageKind {
    logo = 'logo',
    banner = 'banner',
}

@Controller('admin/users')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminUsersController {

    constructor(private readonly service: AdminUsersService) { }

    @Get()
    findAll(@Query() query: AdminUsersQueryDto) {
        return this.service.findAll(query)
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string, @GetUser('id') adminId: string) {
        return this.service.findOne(id, adminId)
    }

    @Patch(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAdminUserDto) {
        return this.service.update(id, dto)
    }

    @Patch(':id/status')
    setActive(
        @Param('id', ParseUUIDPipe) id: string,
        @GetUser('id') adminId: string,
        @Body() dto: SetUserActiveDto,
    ) {
        return this.service.setActive(adminId, id, dto.isActive)
    }

    @Post(':id/verify-email')
    @HttpCode(200)
    verifyEmail(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.verifyEmail(id)
    }

    @Post(':id/resend-verification')
    @HttpCode(200)
    resendVerification(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.resendVerification(id)
    }

    @Post(':id/revoke-sessions')
    @HttpCode(200)
    revokeSessions(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.revokeSessions(id)
    }

    //- Moderación: quita el logo o el banner del vendedor
    @Delete(':id/seller-images/:kind')
    removeSellerImage(
        @Param('id', ParseUUIDPipe) id: string,
        @Param('kind', new ParseEnumPipe(SellerImageKind)) kind: SellerImageKind,
    ) {
        return this.service.removeSellerImage(id, kind)
    }
}