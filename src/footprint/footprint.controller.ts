import { Controller, Post, Body, HttpCode, HttpStatus, UseInterceptors } from '@nestjs/common';
import { FootprintService } from './footprint.service';
import { CalculateFootprintDto } from './dto/calculate-footprint.dto';
import { CacheInterceptor } from '@nestjs/cache-manager';

/**
 * Controller responsible for carbon footprint calculations and logging.
 * Exposes API endpoints under the `/api/footprint` prefix.
 */
@Controller('api/footprint')
export class FootprintController {
  constructor(private readonly footprintService: FootprintService) {}

  /**
   * Calculates the monthly carbon footprint score based on transportation,
   * energy usage, and diet inputs. Intercepts identical payloads using caching.
   *
   * @param {CalculateFootprintDto} body - The structured calculation inputs.
   * @returns {Promise<{ score: number; tips: string[] }>} Object containing the raw score and AI tips.
   */
  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(CacheInterceptor)
  async calculate(@Body() body: CalculateFootprintDto): Promise<{ score: number; tips: string[] }> {
    const { transport, energy, diet, userId } = body;
    return this.footprintService.calculateAndLog(transport, energy, diet, userId);
  }
}
