import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CardDeductions, cardDeductionsOf } from './card-charge';
import { ForecastBill, ForecastInstallment, RecurringCharge } from './forecast-sources';
import { groupRecurringCharges, RecurringChargeGroup } from './recurring-charges';

const collator = new Intl.Collator('pt-BR');

export interface MonthForecastSource {
  month: YearMonth;
  bills: readonly ForecastBill[];
  recurringCharges: readonly RecurringCharge[];
  /** Purchases that paid a monthly entry. */
  paidPurchaseIds: ReadonlySet<string>;
  /** Sum of the category limits; null when no category has one. */
  planned: Money | null;
}

export interface CardsForecast extends CardDeductions {
  /** The bills less the deductions. */
  total: Money;
  bills: readonly ForecastBill[];
}

export interface MonthForecast {
  month: YearMonth;
  total: Money;
  planned: Money | null;
  cards: CardsForecast;
  fixed: RecurringChargeGroup;
  estimated: RecurringChargeGroup;
  installments: ForecastInstallment[];
}

/** What a coming month already costs: card bills, fixed and estimated recurring expenses. */
export function buildMonthForecast(source: MonthForecastSource): MonthForecast {
  const cards = forecastCards(source);
  const { fixed, estimated } = groupRecurringCharges(source.recurringCharges);
  return {
    month: source.month,
    total: Money.sum([cards.total, fixed.total, estimated.total]),
    planned: source.planned,
    cards,
    fixed,
    estimated,
    installments: installmentsOf(source.bills),
  };
}

function forecastCards({ bills, paidPurchaseIds }: MonthForecastSource): CardsForecast {
  const deductions = cardDeductionsOf(
    bills.flatMap((bill) => bill.purchases),
    paidPurchaseIds,
  );
  const total = Money.sum(bills.map((bill) => bill.total))
    .subtract(deductions.paidByRecurring.total)
    .subtract(deductions.ignored.total);
  return { ...deductions, total, bills };
}

function installmentsOf(bills: readonly ForecastBill[]): ForecastInstallment[] {
  return bills
    .flatMap((bill) => bill.installments)
    .sort((first, second) => collator.compare(first.displayName, second.displayName));
}
