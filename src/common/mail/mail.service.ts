import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor(private configService: ConfigService) {}
  private transporter = nodemailer.createTransport({
    host: 'localhost',
    port: 1025,
  });

  async sendResetPasswordEmail(to: string, token: string) {
    const resetUrl = `${this.configService.get('APP_URL')}/api/auth/reset-password?token=${token}`;
    this.logger.log(`Sending reset password email to: ${to}`);
    await this.transporter.sendMail({
      from: 'horse-app@gmail.com',
      to,
      subject: 'Reset your password',
      text: `Click here to reset: ${resetUrl}`,
    });
  }

  async sendVerificationEmail(to: string, token: string) {
    const verifyUrl = `${this.configService.get('APP_URL')}/api/auth/verify-email?token=${token}`;
    this.logger.log(`Sending verification email to: ${to}`);
    await this.transporter.sendMail({
      from: 'horse-app@gmail.com',
      to,
      subject: 'Verify your email',
      text: `Click here to verify: ${verifyUrl}`,
    });
  }
}
