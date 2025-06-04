import { Injectable, Logger } from '@nestjs/common';
import * as cheerio from 'cheerio';

@Injectable()
export class ScraperService {
  private readonly logger = new Logger(ScraperService.name);

  async getProducts() {
    const res = await fetch(
      'https://www.dierallin.nl/dier/paard/voeding?limit=48',
      {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NestScraper/1.0)' },
      },
    );

    if (res.ok) {
      const html = await res.text();
      const $ = cheerio.load(html);
      const productElements = $(
        'div.relative.flex.flex-col.bg-white.border-b.border-r.border-gray-200',
      );

      const products: {
        id: string | null;
        name: string;
        imageUrl: string | undefined;
        price: string;
        fullUrl: string | null;
      }[] = [];

      productElements.each((_, el) => {
        const element = $(el);

        // Get product name
        const name = element.find('p.font-medium').text().trim();

        // Get product ID from product link href (last part after the last dash)
        const href = element.find('a').attr('href') || '';

        // ID from the product detail URL
        const detailUrl = element.find('a').attr('href') || '';
        const idMatch = detailUrl.match(/-(\d{10,})$/);
        const id = idMatch ? idMatch[1] : null;

        // Full URL to detail page
        const baseUrl = 'https://www.dierallin.nl'; // Adjust if needed
        const fullUrl = detailUrl ? baseUrl + detailUrl : null;

        // Get product image src
        const imageUrl = element.find('img').attr('src');

        // Get product price (formatted from the 2 spans inside the price <span>)
        const priceParts = element
          .find('span.text-base')
          .text()
          .trim()
          .split(',');
        const price = priceParts.join('.'); // e.g., "20,99" -> "20.99"

        products.push({
          id,
          name,
          imageUrl,
          price,
          fullUrl,
        });
      });

      this.logger.log(products);
      return products;
    }
  }
}
