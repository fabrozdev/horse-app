import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateHorseDto } from './dto/create-horse.dto';
import { User } from '@db';

@Injectable()
export class HorseService {
  private readonly logger = new Logger(HorseService.name);
  constructor(private readonly prismaService: PrismaService) {}
  async create(payload: CreateHorseDto, userId: User['id']) {
    this.logger.log('Attempting to create a horse');
    const { name, breed, dateOfBirth, horsePicture } = payload;
    const horse = this.prismaService.horse.create({
      data: {
        breed,
        name,
        dateOfBirth: new Date(),
        horsePicture: '',
        passportNumber: '',
        ownerId: userId,
      },
    });

    this.logger.log('Horse created successfully');

    return horse;
  }
  async findByUserId(userId: User['id']) {
    this.logger.log(`Attempting getting horses for user: ${userId}`);
    return this.prismaService.horse.findMany({
      where: {
        ownerId: userId,
      },
    });
  }
}
