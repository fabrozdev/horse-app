import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './common/auth/auth.module';
import { MailModule } from './common/mail/mail.module';

@Module({
  imports: [PrismaModule, UserModule, AuthModule, MailModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
