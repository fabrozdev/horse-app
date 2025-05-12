import { PrismaClient } from '@db';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';

const createPrismaMock = (): DeepMockProxy<PrismaClient> => {
  const prismaMock = mockDeep<PrismaClient>();

  prismaMock.user.create.mockImplementation((args) => {
    return { ...args.data } as never;
  });

  return prismaMock;
};
export { createPrismaMock };
