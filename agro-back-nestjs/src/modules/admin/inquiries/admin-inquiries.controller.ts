import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminInquiriesService } from './admin-inquiries.service'
import { AdminInquiriesQueryDto } from './dto/admin-inquiries-query.dto'

@Controller('admin/inquiries')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminInquiriesController {
    constructor(private readonly service: AdminInquiriesService) { }

    @Get()
    list(@Query() query: AdminInquiriesQueryDto) {
        return this.service.list(query)
    }

    @Get(':id')
    detail(@Param('id') id: string) {
        return this.service.detail(id)
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.service.remove(id)
    }
}