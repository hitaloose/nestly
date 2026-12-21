import { RecurringKind } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';

/** A purchase charged in a card bill. */
export interface BillPurchaseCharge {
  transactionId: string;
  amount: Money;
  /** Ignored by the user: counts nowhere. */
  ignored: boolean;
}

export interface ForecastInstallment {
  displayName: string;
  number: number;
  total: number;
  amount: Money;
}

/** What a card will charge in a month, as the forecast needs it. */
export interface ForecastBill {
  institution: string;
  accountName: string;
  closingDate: CalendarDate | null;
  dueDate: CalendarDate | null;
  total: Money;
  /** true when only projected installments make up the bill. */
  projected: boolean;
  purchases: BillPurchaseCharge[];
  installments: ForecastInstallment[];
}

/** A recurring expense's entry in a month. */
export interface RecurringCharge {
  name: string;
  kind: RecurringKind;
  amount: Money;
  /** YYYY-MM-DD */
  dueDate: string;
}
