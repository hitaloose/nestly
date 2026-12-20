import { Controller, Get } from '@nestjs/common';
import { ForecastResponse } from '@nestly/shared';
import { GetForecastUseCase } from '../application/get-forecast.use-case';
import { toForecastResponse } from './forecast.presenter';

@Controller('forecast')
export class ForecastController {
  constructor(private readonly getForecast: GetForecastUseCase) {}

  @Get()
  async list(): Promise<ForecastResponse> {
    return toForecastResponse(await this.getForecast.execute());
  }
}
