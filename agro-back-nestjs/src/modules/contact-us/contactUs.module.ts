import { Module } from '@nestjs/common'
import { ContactUsController } from './contactUs.controller';
import { ContactUsService } from './contactUs.service';
import { MailModule } from '../mail/mail.module';

@Module({
    imports: [MailModule],
    controllers: [ContactUsController],
    providers: [ContactUsService],
})
export class ContactUsModule {}