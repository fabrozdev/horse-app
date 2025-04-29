import { PrismaClient } from '@prisma/client';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';

const createPrismaMock = (): DeepMockProxy<PrismaClient> => {
  const prismaMock = mockDeep<PrismaClient>();

  return prismaMock;
};
export { createPrismaMock };
