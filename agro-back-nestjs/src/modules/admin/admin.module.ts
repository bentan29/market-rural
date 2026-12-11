import { Module } from '@nestjs/common';
import { AdminUsersService } from './admin-users/admin.users.service';
import { AdminUsersController } from './admin-users/admin.users.controller';
import { PrismaModule } from 'src/core/prisma/prisma.service';
import { SessionModule } from '../session/session.module';
import { PassportModule } from '@nestjs/passport';
import { AdminDashboardController } from './admin-dashboard/admin-dashbard.controller';
import { AdminDashboardService } from './admin-dashboard/admin-dashboard.service';
import { AuthModule } from '../auth/auth.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { AdminListingsController } from './listings/admin-listings.controller';
import { AdminListingsService } from './listings/admin-listings.service';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AdminPlansController } from './plans/admin-plans.controller';
import { AdminPlansService } from './plans/admin-plans.service';
import { AdminSubscriptionsController } from './subscriptions/admin-subscriptions.controller';
import { AdminSubscriptionsService } from './subscriptions/admin-subscriptions.service';
import { AdminInquiriesController } from './inquiries/admin-inquiries.controller';
import { AdminSessionsController } from './sessions/admin-sessions.controller';
import { AdminInquiriesService } from './inquiries/admin-inquiries.service';
import { AdminSessionsService } from './sessions/admin-sessions.service';

@Module({

  imports: [
    PrismaModule,
    SessionModule,
    AuthModule, // exporta EmailVerificationService
    CloudinaryModule,
    SubscriptionModule,
    PassportModule.register({ defaultStrategy: 'jwt', session: false }),
  ],

  controllers: [
    AdminUsersController,
    AdminDashboardController,
    AdminListingsController,
    AdminPlansController,
    AdminSubscriptionsController,
    AdminInquiriesController,
    AdminSessionsController,
  ],

  providers: [
    AdminUsersService,
    AdminDashboardService,
    AdminListingsService,
    AdminPlansService,
    AdminSubscriptionsService,
    AdminInquiriesService,
    AdminSessionsService,
  ],
})
export class AdminModule { }
