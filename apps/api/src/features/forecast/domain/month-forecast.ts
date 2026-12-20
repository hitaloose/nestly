import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { cardChargeOf } from './card-charge';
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

export interface ChargedBill {
  bill: ForecastBill;
  /** The bill total without the purchases that paid a monthly entry. */
  charge: Money;
}

export interface MonthForecast {
  month: YearMonth;
  total: Money;
  planned: Money | null;
  cards: { total: Money; bills: ChargedBill[] };
  fixed: RecurringChargeGroup;
  estimated: RecurringChargeGroup;
  installments: ForecastInstallment[];
}

/** What a coming month already costs: card bills, fixed and estimated recurring expenses. */
export function buildMonthForecast(source: MonthForecastSource): MonthForecast {
  const bills = source.bills.map((bill) => ({
    bill,
    charge: cardChargeOf(bill, source.paidPurchaseIds),
  }));
  const cardsTotal = Money.sum(bills.map(({ charge }) => charge));
  const { fixed, estimated } = groupRecurringCharges(source.recurringCharges);
  return {
    month: source.month,
    total: Money.sum([cardsTotal, fixed.total, estimated.total]),
    planned: source.planned,
    cards: { total: cardsTotal, bills },
    fixed,
    estimated,
    installments: installmentsOf(source.bills),
  };
}

function installmentsOf(bills: readonly ForecastBill[]): ForecastInstallment[] {
  return bills
    .flatMap((bill) => bill.installments)
    .sort((first, second) => collator.compare(first.displayName, second.displayName));
}
