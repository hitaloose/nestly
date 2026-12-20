import { Controller, Get } from '@nestjs/common';
import { TodaySummaryResponse } from '@nestly/shared';
import { GetTodaySummaryUseCase } from '../application/get-today-summary.use-case';
import { toTodaySummaryResponse } from './today-summary.presenter';

@Controller('summary')
export class SummaryController {
  constructor(private readonly getTodaySummary: GetTodaySummaryUseCase) {}

  @Get('today')
  async today(): Promise<TodaySummaryResponse> {
    return toTodaySummaryResponse(await this.getTodaySummary.execute());
  }
}
