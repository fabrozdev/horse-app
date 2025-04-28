import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { User } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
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
    } = payload;
    return this.prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        city,
        country,
        profilePicture,
        passwordHash: password,
      },
    });
  }

  async findById(id: User['id']): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: User['email']): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
