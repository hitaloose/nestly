import { YearMonth } from '@nestly/shared';
import { ForecastBill } from '../../domain/forecast-sources';

export const FORECAST_CARD_BILL_READER = Symbol('ForecastCardBillReader');

export interface ForecastCardBillReader {
  /** Each card's bill of the month, stored or projected from its installments. */
  billsOf(month: YearMonth): Promise<ForecastBill[]>;
}
