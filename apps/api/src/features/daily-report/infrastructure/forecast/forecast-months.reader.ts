import { Injectable } from '@nestjs/common';
import { GetForecastUseCase } from '../../../forecast/application/get-forecast.use-case';
import { MonthForecast } from '../../../forecast/domain/month-forecast';
import { ForecastMonthsReader } from '../../application/ports/forecast-months.reader';
import { ReportForecastMonth } from '../../domain/daily-report';

/** Reads the months through the forecast of Próximos meses, so both show the same totals. */
@Injectable()
export class ForecastNextMonthsReader implements ForecastMonthsReader {
  constructor(private readonly getForecast: GetForecastUseCase) {}

  async nextMonths(count: number): Promise<ReportForecastMonth[]> {
    const months = await this.getForecast.execute();
    return months.slice(0, count).map(toReportForecastMonth);
  }
}

function toReportForecastMonth(forecast: MonthForecast): ReportForecastMonth {
  return {
    month: forecast.month,
    total: forecast.total,
    cards: forecast.cards.total,
    fixed: forecast.fixed.total,
    estimated: forecast.estimated.total,
  };
}
