import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateHorseDto } from './dto/create-horse.dto';
import { User } from '@db';
import { S3Service } from '../s3/s3.service';

@Injectable()
export class HorseService {
  private readonly logger = new Logger(HorseService.name);
  constructor(
    private readonly prismaService: PrismaService,
    private readonly s3Service: S3Service,
  ) {}
  async create(
    image: Express.Multer.File,
    payload: CreateHorseDto,
    userId: User['id'],
  ) {
    this.logger.log('Attempting to create a horse');
    const { name, breed, dateOfBirth } = payload;

    const imageUrl = await this.s3Service.uploadFile(
      image.buffer,
      `horses/${userId}-${Date.now()}.jpg`,
      image.mimetype,
    );

    const horse = this.prismaService.horse.create({
      data: {
        breed,
        name,
        dateOfBirth: new Date(),
        horsePicture: imageUrl.key,
        passportNumber: '',
        ownerId: userId,
      },
    });

    this.logger.log('Horse created successfully');

    return horse;
  }
  async findByUserId(userId: User['id']) {
    this.logger.log(`Attempting getting horses for user: ${userId}`);
    const horses = await this.prismaService.horse.findMany({
      where: {
        ownerId: userId,
      },
    });

    const horsesWithSignedUrls = await Promise.all(
      horses.map(async (h) => {
        return {
          ...h,
          horsePicture: h.horsePicture
            ? await this.s3Service.getSignedUrl(h.horsePicture)
            : null,
        };
      }),
    );

    return horsesWithSignedUrls;
  }
}
