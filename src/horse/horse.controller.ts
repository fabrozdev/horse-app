import { Body, Controller, Get, Post, Request } from '@nestjs/common';
import { HorseService } from './horse.service';
import { CreateHorseDto } from './dto/create-horse.dto';

@Controller('horse')
export class HorseController {
  constructor(private horseService: HorseService) {}
  @Post('create')
  async create(@Request() req, @Body() payload: CreateHorseDto) {
    return this.horseService.create(payload, req.user.id);
  }

  @Get()
  async getByUserId(@Request() req) {
    return this.horseService.findByUserId(req.user.id);
  }
}
