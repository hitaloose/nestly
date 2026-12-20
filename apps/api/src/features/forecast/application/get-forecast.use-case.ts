import { Inject, Injectable } from '@nestjs/common';
import { FORECAST_MONTH_COUNT, YearMonth } from '@nestly/shared';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { forecastMonthsAfter } from '../domain/forecast-months';
import { buildMonthForecast, MonthForecast } from '../domain/month-forecast';
import { MonthForecastSourcesCollector } from './month-forecast-sources-collector';
import { PLANNED_BUDGET_READER, PlannedBudgetReader } from './ports/planned-budget.reader';

/** What each coming month already costs: card bills, installments and recurring expenses. */
@Injectable()
export class GetForecastUseCase {
  constructor(
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly sources: MonthForecastSourcesCollector,
    @Inject(PLANNED_BUDGET_READER) private readonly plannedBudget: PlannedBudgetReader,
  ) {}

  async execute(): Promise<MonthForecast[]> {
    const months = forecastMonthsAfter(currentMonthOf(this.clock), FORECAST_MONTH_COUNT);
    return Promise.all(months.map((month) => this.forecastOf(month)));
  }

  private async forecastOf(month: YearMonth): Promise<MonthForecast> {
    const [sources, planned] = await Promise.all([
      this.sources.collect(month),
      this.plannedBudget.plannedIn(month),
    ]);
    return buildMonthForecast({ month, planned, ...sources });
  }
}
