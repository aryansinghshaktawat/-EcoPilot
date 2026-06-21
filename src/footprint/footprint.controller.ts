import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { FootprintService } from './footprint.service';

interface CalculateFootprintDto {
  transport: number;
  energy: number;
  diet: string;
  userId?: string;
}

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
