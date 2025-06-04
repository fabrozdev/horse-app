import { Controller, Get } from '@nestjs/common';
import { ScraperService } from './scraper.service';
import { Public } from '../common/auth/decorators/public.decorator';

@Controller('scraper')
export class ScraperController {
  constructor(readonly scraperService: ScraperService) {}

  @Public()
  @Get('/')
  async getProducts() {
    return this.scraperService.getProducts();
  }
}
