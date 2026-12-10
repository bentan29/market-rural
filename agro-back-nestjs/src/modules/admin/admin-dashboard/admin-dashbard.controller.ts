import { Controller, Get, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { AdminGuard } from 'src/core/guards/admin.guard'
import { AdminDashboardService } from './admin-dashboard.service'

@Controller('admin/dashboard')
@UseGuards(AuthGuard(), AdminGuard)
export class AdminDashboardController {

    constructor(private readonly service: AdminDashboardService) { }

    @Get()
    getStats() {
        return this.service.getStats()
    }
}