import { CardBillStatus, YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { BillingCycle } from './billing-cycle';
import { CardBill } from './card-bill';
import { cardBillTotal } from './card-bill-total';
import { ProjectedInstallment } from './installment-plan';

const PROJECTED_BILL_STATUS: CardBillStatus = 'open';

/** A purchase placed in the bill. */
export interface BillPurchase {
  id: string;
  displayName: string;
  amount: Money;
  installment: { number: number; total: number } | null;
  ignored: boolean;
}

export interface MonthCardBillSource {
  accountId: string;
  month: YearMonth;
  today: CalendarDate;
  bill: CardBill | null;
  cycle: BillingCycle | null;
  purchases: readonly BillPurchase[];
  projectedInstallments: readonly ProjectedInstallment[];
}

/** A purchase charged in the bill, so other features can tell which ones they account for. */
export interface BillPurchaseCharge {
  transactionId: string;
  amount: Money;
  /** Ignored by the user: it is in the bank's bill, but counts nowhere in the app. */
  ignored: boolean;
}

export interface BillInstallmentLine {
  displayName: string;
  number: number;
  total: number;
  amount: Money;
  projected: boolean;
}

/** What a card will charge in a month, stored or projected. */
export interface MonthCardBill {
  accountId: string;
  billId: string | null;
  month: YearMonth;
  closingDate: CalendarDate | null;
  dueDate: CalendarDate | null;
  total: Money;
  status: CardBillStatus;
  confirmed: boolean;
  /** true when the app has no bill for the month yet and only installments make it up. */
  projected: boolean;
  installments: BillInstallmentLine[];
  purchases: BillPurchaseCharge[];
}

export function buildMonthCardBill(source: MonthCardBillSource): MonthCardBill | null {
  return source.bill ? describeStoredBill(source, source.bill) : describeProjectedBill(source);
}

// Once the bank closed the bill its total already holds the real installments.
function describeStoredBill(source: MonthCardBillSource, bill: CardBill): MonthCardBill {
  const projected = bill.isConfirmed ? [] : source.projectedInstallments;
  return {
    accountId: source.accountId,
    billId: bill.id,
    month: source.month,
    closingDate: bill.closingDate,
    dueDate: bill.dueDate,
    total: cardBillTotal(bill, amountsOf(source.purchases), amountsOf(projected)),
    status: bill.statusOn(source.today),
    confirmed: bill.isConfirmed,
    projected: false,
    installments: installmentLines(source.purchases, projected),
    purchases: chargesOf(source.purchases),
  };
}

// Past months had their real bills; only coming months are worth projecting.
function describeProjectedBill(source: MonthCardBillSource): MonthCardBill | null {
  const { projectedInstallments, month, cycle } = source;
  if (projectedInstallments.length === 0 || month.isBefore(source.today.yearMonth)) {
    return null;
  }
  return {
    accountId: source.accountId,
    billId: null,
    month,
    closingDate: cycle?.closingDateOf(month) ?? null,
    dueDate: cycle?.dueDateOf(month) ?? null,
    total: cardBillTotal(null, [], amountsOf(projectedInstallments)),
    status: PROJECTED_BILL_STATUS,
    confirmed: false,
    projected: true,
    installments: installmentLines([], projectedInstallments),
    purchases: [],
  };
}

function chargesOf(purchases: readonly BillPurchase[]): BillPurchaseCharge[] {
  return purchases.map(({ id, amount, ignored }) => ({ transactionId: id, amount, ignored }));
}

function amountsOf(items: readonly { amount: Money }[]): Money[] {
  return items.map((item) => item.amount);
}

function installmentLines(
  purchases: readonly BillPurchase[],
  projected: readonly ProjectedInstallment[],
): BillInstallmentLine[] {
  const real = purchases.flatMap(({ displayName, amount, installment }) =>
    installment
      ? [
          {
            displayName,
            amount,
            number: installment.number,
            total: installment.total,
            projected: false,
          },
        ]
      : [],
  );
  const coming = projected.map(({ displayName, amount, number, total }) => ({
    displayName,
    amount,
    number,
    total,
    projected: true,
  }));
  return [...real, ...coming].sort((first, second) =>
    first.displayName.localeCompare(second.displayName, 'pt-BR'),
  );
}
