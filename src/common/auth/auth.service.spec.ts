import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { createPrismaMock } from '../test/prisma-mock';
import { mockSignIn, mockUser } from './mocks/mock-user';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';
import { UserService } from '../../user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let authService: AuthService;
  const prismaMock = createPrismaMock();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        ConfigService,
        MailService,
        UserService,
        JwtService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('signIn', () => {
    it('should create a new user', async () => {
      const user = await authService.signIn(mockSignIn);
      expect(user).toBeDefined();
      expect(user.verificationToken).not.toBeNull();
    });

    it('should create a new user', async () => {
      const user = await authService.signIn(mockSignIn);
      expect(user).toBeDefined();
      expect(user.verificationToken).not.toBeNull();
    });
  });

  describe('validateUser', () => {
    it('should return user if password matches', async () => {
      const mock = {
        ...mockUser,
        password: await bcrypt.hash('password', 10),
      };
      prismaMock.user.findUnique.mockResolvedValue(mock);

      const result = await authService.validateUser(mock.email, 'password');
      expect(result).toEqual(mock);
    });

    it('should return null if user is not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      const result = await authService.validateUser(
        mockUser.email,
        mockUser.password,
      );
      expect(result).toBeNull();
    });

    it('should return null if password is incorrect', async () => {
      const mock = {
        ...mockUser,
        password: await bcrypt.hash('password', 10),
      };
      prismaMock.user.findUnique.mockResolvedValue(mock);

      const result = await authService.validateUser(
        mockUser.email,
        'wrongpass',
      );
      expect(result).toBeNull();
    });
  });
});
