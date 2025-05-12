import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from '@db';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  constructor(private readonly prisma: PrismaService) {}

  async create(payload: CreateUserDto): Promise<User> {
    const {
      email,
      firstName,
      lastName,
      password,
      city,
      country,
      profilePicture,
      verificationToken,
    } = payload;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser)
      throw new BadRequestException(
        `User with email: ${existingUser.email} already exists.`,
      );

    return this.prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        city,
        country,
        profilePicture,
        password,
        verificationToken,
      },
    });
  }

  async findById(id: User['id']): Promise<User | null> {
    this.logger.log(`Attempting getting user with id: ${id}`);
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: User['email']): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
