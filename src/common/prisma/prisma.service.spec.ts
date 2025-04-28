import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let prismaService: PrismaService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    prismaService = app.get<PrismaService>(PrismaService);
  });

  describe('prisma service', () => {
    it('should be defined', () => {
      expect(prismaService).toBeDefined();
    });
  });
});
