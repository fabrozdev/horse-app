/*eslint-disable @typescript-eslint/no-unsafe-assignment*/
/*eslint-disable @typescript-eslint/no-unsafe-member-access*/

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/user.service';
import { SignInDto } from '../../user/dto/create-user.dto';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { randomUUID } from 'crypto';
import { User } from '@db';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private configService: ConfigService,
    private prisma: PrismaService,
    private mailService: MailService,
    private userService: UserService,
  ) {}

  async hashData(data: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(data, salt);
  }

  async comparePassword(password: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(password, hashed);
  }

  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (user && (await this.comparePassword(password, user.password))) {
      return user; // you could strip sensitive info here if you want
    }
    return null;
  }

  async signIn(payload: SignInDto) {
    this.logger.log(
      `Attempting to register new user with email: ${payload.email}`,
    );
    const hash = await bcrypt.hash(payload.password, 10);
    const verificationToken = randomUUID();
    const user = await this.userService.create({
      ...payload,
      password: hash,
      verificationToken,
    });
    await this.mailService.sendVerificationEmail(
      payload.email,
      verificationToken,
    );

    return user;
  }

  async login(user: User): Promise<User & { accessToken: string }> {
    this.logger.log(`Attempting login for user: ${user.email}`);
    const payload = { email: user.email, sub: user.id };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: await this.hashData(refreshToken) },
    });
    this.logger.log({
      ...updatedUser,
      accessToken,
      refreshToken: refreshToken,
    });

    return { ...updatedUser, accessToken, refreshToken: refreshToken };
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async refreshToken(refreshToken: string) {
    this.logger.log(`Attempting to refresh token`);

    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
    } catch (err) {
      throw new ForbiddenException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.refreshToken) {
      throw new ForbiddenException('Access Denied');
    }

    const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isMatch) {
      throw new ForbiddenException('Refresh token does not match');
    }

    return this.login(user);
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return;

    const token = randomUUID();
    const expiry = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    this.logger.log(`Setting reset email for user: ${user.id} - ${user.email}`);
    await this.prisma.user.update({
      where: { email },
      data: {
        resetToken: token,
        resetTokenExpiry: expiry,
      },
    });

    await this.mailService.sendResetPasswordEmail(email, token);
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gte: new Date() },
      },
    });

    if (!user) throw new ForbiddenException('Invalid or expired token');

    const hashed = await this.hashData(newPassword);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashed,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });
  }

  async verifyEmail(
    token: User['verificationToken'],
  ): Promise<User & { accessToken: string }> {
    let user = await this.prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) throw new BadRequestException('Invalid token');

    this.logger.log(`Verifying email for user: ${user.id} - ${user.email}`);

    user = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
      },
    });

    this.logger.log(
      `Successfully verified email for user: ${user.id} - ${user.email}`,
    );

    return await this.login(user);
  }
}
