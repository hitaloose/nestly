import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { ForecastBill, RecurringCharge } from '../domain/forecast-sources';

export function forecastBill(overrides: Partial<ForecastBill> = {}): ForecastBill {
  return {
    institution: 'Nubank',
    accountName: 'Nubank Mastercard',
    closingDate: CalendarDate.parse('2027-01-03'),
    dueDate: CalendarDate.parse('2027-01-10'),
    total: Money.fromCents(0),
    projected: false,
    purchases: [],
    installments: [],
    ...overrides,
  };
}

export function recurringCharge(overrides: Partial<RecurringCharge> = {}): RecurringCharge {
  return {
    name: 'Aluguel',
    kind: 'fixed',
    amount: Money.fromCents(195000),
    dueDate: '2027-01-05',
    ...overrides,
  };
}
