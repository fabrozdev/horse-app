import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor() {}
  private transporter = nodemailer.createTransport({
    host: 'smtp.example.com',
    port: 587,
    auth: {
      user: 'user@example.com',
      pass: 'yourpassword',
    },
  });

  async sendResetPasswordEmail(to: string, token: string) {
    const resetUrl = `https://yourapp.com/reset-password?token=${token}`;
    this.logger.log(`Sending reset password email to: ${to}`);
    await this.transporter.sendMail({
      to,
      subject: 'Reset your password',
      text: `Click here to reset: ${resetUrl}`,
    });
  }

  async sendVerificationEmail(to: string, token: string) {
    const verifyUrl = `https://yourapp.com/verify-email?token=${token}`;
    this.logger.log(`Sending verification email to: ${to}`);
    await this.transporter.sendMail({
      to,
      subject: 'Verify your email',
      text: `Click here to verify: ${verifyUrl}`,
    });
  }
}
