import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { FootprintService } from './footprint.service';
import { CalculateFootprintDto } from './dto/calculate-footprint.dto';

@Controller('api/footprint')
export class FootprintController {
  constructor(private readonly footprintService: FootprintService) {}

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  async calculate(@Body() body: CalculateFootprintDto) {
    const { transport, energy, diet, userId } = body;
    return this.footprintService.calculateAndLog(transport, energy, diet, userId);
  }
}
