import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { HorseService } from './horse.service';
import { CreateHorseDto } from './dto/create-horse.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';

@Controller('horse')
export class HorseController {
  constructor(private horseService: HorseService) {}
  @Post('create')
  @UseInterceptors(
    FileInterceptor('image', { storage: multer.memoryStorage() }),
  )
  async create(
    @Request() req,
    @UploadedFile() image: Express.Multer.File,
    @Body() payload: CreateHorseDto,
  ) {
    return this.horseService.create(image, payload, req.user.id);
  }

  @Get()
  async getByUserId(@Request() req) {
    return this.horseService.findByUserId(req.user.id);
  }
}
