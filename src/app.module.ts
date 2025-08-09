import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './common/auth/auth.module';
import { MailModule } from './common/mail/mail.module';
import { ChatModule } from './chat/chat.module';
import { LlmModule } from './llm/llm.module';
import { ScraperModule } from './scraper/scraper.module';
import { HorseService } from './horse/horse.service';
import { HorseModule } from './horse/horse.module';
import { S3Module } from './s3/s3.module';

@Module({
  imports: [
    PrismaModule,
    UserModule,
    AuthModule,
    MailModule,
    ChatModule,
    LlmModule,
    ScraperModule,
    HorseModule,
    S3Module,
  ],
  controllers: [],
  providers: [HorseService],
})
export class AppModule {}
