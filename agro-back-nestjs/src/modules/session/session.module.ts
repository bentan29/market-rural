import { Module } from '@nestjs/common';
import { SessionService } from './session.service';
import { PrismaModule } from 'src/core/prisma/prisma.service';
import { TokensModule } from '../tokens/tokens.module';

@Module({
  imports: [PrismaModule,TokensModule],
  providers: [SessionService],
  exports: [SessionService]
})
export class SessionModule {}
