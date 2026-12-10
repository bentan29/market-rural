import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminPlansService } from './admin-plans.service'
import { CreatePlanDto, UpdatePlanDto } from './dto/admin-plan.dto'

@Controller('admin/plans')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminPlansController {

    constructor(private readonly service: AdminPlansService) { }

    @Get()
    findAll() {
        return this.service.findAll()
    }

    @Post()
    create(@Body() dto: CreatePlanDto) {
        return this.service.create(dto)
    }

    @Patch(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePlanDto) {
        return this.service.update(id, dto)
    }

    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.remove(id)
    }
}