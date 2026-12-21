import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { forecastBill, recurringCharge } from '../testing/forecast-builders';
import { buildMonthForecast, MonthForecastSource } from './month-forecast';

const JANUARY = YearMonth.parse('2027-01');
const NETFLIX = {
  transactionId: 'purchase-netflix',
  amount: Money.fromCents(5590),
  ignored: false,
};

function source(overrides: Partial<MonthForecastSource> = {}): MonthForecastSource {
  return {
    month: JANUARY,
    bills: [],
    recurringCharges: [],
    paidPurchaseIds: new Set(),
    planned: null,
    ...overrides,
  };
}

describe('buildMonthForecast', () => {
  it('adds up the card bills, the fixed and the estimated charges', () => {
    const forecast = buildMonthForecast(
      source({
        bills: [
          forecastBill({ total: Money.fromCents(128460) }),
          forecastBill({ institution: 'Mercado Pago', total: Money.fromCents(35620) }),
        ],
        recurringCharges: [
          recurringCharge({ amount: Money.fromCents(195000) }),
          recurringCharge({ name: 'Energia', kind: 'estimated', amount: Money.fromCents(32500) }),
        ],
        planned: Money.fromCents(580000),
      }),
    );

    expect(forecast.month).toBe(JANUARY);
    expect(forecast.cards.total.cents).toBe(164080);
    expect(forecast.fixed.total.cents).toBe(195000);
    expect(forecast.estimated.total.cents).toBe(32500);
    expect(forecast.total.cents).toBe(164080 + 195000 + 32500);
    expect(forecast.planned?.cents).toBe(580000);
  });

  it('keeps the bills whole and deducts the purchases that paid a monthly entry', () => {
    const forecast = buildMonthForecast(
      source({
        bills: [forecastBill({ total: Money.fromCents(12080), purchases: [NETFLIX] })],
        recurringCharges: [recurringCharge({ name: 'Netflix', amount: Money.fromCents(5590) })],
        paidPurchaseIds: new Set(['purchase-netflix']),
      }),
    );

    expect(forecast.cards.bills.map((bill) => bill.total.cents)).toEqual([12080]);
    expect(forecast.cards.paidByRecurring).toEqual({ total: Money.fromCents(5590), count: 1 });
    expect(forecast.cards.total.cents).toBe(6490);
    expect(forecast.total.cents).toBe(6490 + 5590);
  });

  it('adds up the deductions of every card', () => {
    const ignored = { ...NETFLIX, ignored: true };
    const forecast = buildMonthForecast(
      source({
        bills: [
          forecastBill({ total: Money.fromCents(12080), purchases: [ignored] }),
          forecastBill({ total: Money.fromCents(10000), purchases: [ignored] }),
        ],
      }),
    );

    expect(forecast.cards.ignored).toEqual({ total: Money.fromCents(11180), count: 2 });
    expect(forecast.cards.total.cents).toBe(12080 + 10000 - 11180);
  });

  it('joins the installments of every bill, by name', () => {
    const forecast = buildMonthForecast(
      source({
        bills: [
          forecastBill({
            installments: [
              { displayName: 'Passagem aérea', number: 2, total: 3, amount: Money.fromCents(6000) },
            ],
          }),
          forecastBill({
            installments: [
              { displayName: 'Notebook', number: 6, total: 12, amount: Money.fromCents(31240) },
            ],
          }),
        ],
      }),
    );

    expect(forecast.installments.map((line) => line.displayName)).toEqual([
      'Notebook',
      'Passagem aérea',
    ]);
  });

  it('forecasts nothing for a month without bills or recurring expenses', () => {
    const forecast = buildMonthForecast(source());

    expect(forecast.total).toEqual(Money.zero());
    expect(forecast.cards.bills).toEqual([]);
    expect(forecast.installments).toEqual([]);
  });
});
