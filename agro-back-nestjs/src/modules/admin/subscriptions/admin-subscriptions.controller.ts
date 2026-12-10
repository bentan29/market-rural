import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminSubscriptionsService } from './admin-subscriptions.service'
import {
    AdminSubscriptionsQueryDto,
    ReactivateSubscriptionDto,
    UpdateSubscriptionDto,
} from './dto/admin-subscriptions.dto'

@Controller('admin/subscriptions')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminSubscriptionsController {

    constructor(private readonly service: AdminSubscriptionsService) { }

    @Get()
    findAll(@Query() query: AdminSubscriptionsQueryDto) {
        return this.service.findAll(query)
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.findOne(id)
    }

    @Patch(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSubscriptionDto) {
        return this.service.update(id, dto)
    }

    @Post(':id/cancel')
    @HttpCode(200)
    cancel(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.cancel(id)
    }

    @Post(':id/reactivate')
    @HttpCode(200)
    reactivate(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReactivateSubscriptionDto) {
        return this.service.reactivate(id, dto)
    }
}