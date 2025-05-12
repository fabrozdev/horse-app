import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './common/auth/auth.module';
import { MailModule } from './common/mail/mail.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [PrismaModule, UserModule, AuthModule, MailModule, ChatModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
