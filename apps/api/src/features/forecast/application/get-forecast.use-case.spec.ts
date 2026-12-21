import { FORECAST_MONTH_COUNT } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { FakeClock } from '../../../shared/testing/fake-clock';
import { forecastBill, recurringCharge } from '../testing/forecast-builders';
import {
  InMemoryBillPaymentReader,
  InMemoryForecastCardBillReader,
  InMemoryForecastRecurringReader,
  InMemoryPlannedBudgetReader,
} from '../testing/in-memory-forecast-readers';
import { GetForecastUseCase } from './get-forecast.use-case';
import { MonthForecastSourcesCollector } from './month-forecast-sources-collector';

// 21:00 in São Paulo on December 31st is already January 1st in UTC.
const NEW_YEARS_EVE = new Date('2027-01-01T00:00:00.000Z');
const NETFLIX = {
  transactionId: 'purchase-netflix',
  amount: Money.fromCents(5590),
  ignored: false,
};

describe('GetForecastUseCase', () => {
  let cardBills: InMemoryForecastCardBillReader;
  let recurring: InMemoryForecastRecurringReader;
  let payments: InMemoryBillPaymentReader;
  let planned: InMemoryPlannedBudgetReader;
  let getForecast: GetForecastUseCase;

  beforeEach(() => {
    cardBills = new InMemoryForecastCardBillReader();
    recurring = new InMemoryForecastRecurringReader();
    payments = new InMemoryBillPaymentReader();
    planned = new InMemoryPlannedBudgetReader();
    getForecast = new GetForecastUseCase(
      new FakeClock(NEW_YEARS_EVE),
      new MonthForecastSourcesCollector(cardBills, recurring, payments),
      planned,
    );
  });

  it('forecasts the coming months, starting with the next one in São Paulo', async () => {
    const months = await getForecast.execute();

    expect(months).toHaveLength(FORECAST_MONTH_COUNT);
    expect(months[0]?.month.toString()).toBe('2027-01');
    expect(months[FORECAST_MONTH_COUNT - 1]?.month.toString()).toBe('2027-12');
  });

  it('adds up each month from its card bills, recurring charges and planned budget', async () => {
    cardBills.setBills('2027-01', [forecastBill({ total: Money.fromCents(128460) })]);
    recurring.setCharges('2027-01', [recurringCharge({ amount: Money.fromCents(195000) })]);
    planned.setPlanned(Money.fromCents(580000));

    const [january] = await getForecast.execute();

    expect(january?.total.cents).toBe(128460 + 195000);
    expect(january?.planned?.cents).toBe(580000);
  });

  it('leaves out of the bills the purchases that paid a monthly entry', async () => {
    cardBills.setBills('2027-01', [
      forecastBill({ total: Money.fromCents(12080), purchases: [NETFLIX] }),
    ]);
    payments.markPaid('purchase-netflix');

    const [january] = await getForecast.execute();

    expect(january?.cards.total.cents).toBe(6490);
  });
});
