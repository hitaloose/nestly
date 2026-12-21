import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { FakeClock } from '../../../../shared/testing/fake-clock';
import { GetForecastUseCase } from '../../../forecast/application/get-forecast.use-case';
import { MonthForecastSourcesCollector } from '../../../forecast/application/month-forecast-sources-collector';
import { forecastBill, recurringCharge } from '../../../forecast/testing/forecast-builders';
import {
  InMemoryBillPaymentReader,
  InMemoryForecastCardBillReader,
  InMemoryForecastRecurringReader,
  InMemoryPlannedBudgetReader,
} from '../../../forecast/testing/in-memory-forecast-readers';
import { ForecastNextMonthsReader } from './forecast-months.reader';

const NOW = new Date('2026-12-21T10:00:00.000Z');

describe('ForecastNextMonthsReader', () => {
  let cardBills: InMemoryForecastCardBillReader;
  let recurring: InMemoryForecastRecurringReader;
  let reader: ForecastNextMonthsReader;

  beforeEach(() => {
    cardBills = new InMemoryForecastCardBillReader();
    recurring = new InMemoryForecastRecurringReader();
    reader = new ForecastNextMonthsReader(
      new GetForecastUseCase(
        new FakeClock(NOW),
        new MonthForecastSourcesCollector(cardBills, recurring, new InMemoryBillPaymentReader()),
        new InMemoryPlannedBudgetReader(),
      ),
    );
  });

  it('gives the first months after the current one', async () => {
    const months = await reader.nextMonths(3);

    expect(months.map(({ month }) => month.toString())).toEqual(['2027-01', '2027-02', '2027-03']);
  });

  it('splits each month total into cards, fixed and estimated', async () => {
    cardBills.setBills('2027-01', [forecastBill({ total: Money.fromCents(320000) })]);
    recurring.setCharges('2027-01', [
      recurringCharge({ kind: 'fixed', amount: Money.fromCents(250000) }),
      recurringCharge({ kind: 'estimated', amount: Money.fromCents(42000) }),
    ]);

    const [january] = await reader.nextMonths(1);

    expect(january).toEqual({
      month: YearMonth.parse('2027-01'),
      total: Money.fromCents(612000),
      cards: Money.fromCents(320000),
      fixed: Money.fromCents(250000),
      estimated: Money.fromCents(42000),
    });
  });
});
