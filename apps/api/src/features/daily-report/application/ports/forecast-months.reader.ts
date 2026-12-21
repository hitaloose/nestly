import { ReportForecastMonth } from '../../domain/daily-report';

export const FORECAST_MONTHS_READER = Symbol('ForecastMonthsReader');

export interface ForecastMonthsReader {
  /** The first months after the current one, as Próximos meses shows them. */
  nextMonths(count: number): Promise<ReportForecastMonth[]>;
}
