import { YearMonth } from '@nestly/shared';
import { RecurringCharge } from '../../domain/forecast-sources';

export const FORECAST_RECURRING_READER = Symbol('ForecastRecurringReader');

export interface ForecastRecurringReader {
  /** The entry of each recurring expense active in the month. */
  chargesOf(month: YearMonth): Promise<RecurringCharge[]>;
}
