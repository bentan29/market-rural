import { Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminSessionsService } from './admin-sessions.service'
import { AdminSessionsQueryDto } from './dto/admin-sessions-query.dto'

@Controller('admin/sessions')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminSessionsController {
    constructor(private readonly service: AdminSessionsService) { }

    @Get()
    list(@Query() query: AdminSessionsQueryDto, @Req() req: { user: { id: string } }) {
        return this.service.list(query, req.user.id)
    }

    @Post(':id/revoke')
    revoke(@Param('id') id: string) {
        return this.service.revoke(id)
    }
}