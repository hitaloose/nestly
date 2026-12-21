import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Money } from '../../../../shared/domain/money';

export const CARD_PURCHASE_READER = Symbol('CardPurchaseReader');

/** A bank purchase as card bills need it. */
export interface CardPurchase {
  id: string;
  pluggyTransactionId: string;
  accountId: string;
  isOnCreditCard: boolean;
  displayName: string;
  merchantKey: string;
  amount: Money;
  occurredOn: CalendarDate;
  installment: { number: number; total: number; purchasedOn: CalendarDate | null } | null;
  ignored: boolean;
}

export interface CardPurchaseReader {
  /** Unknown ids are left out. */
  findByIds(ids: readonly string[]): Promise<CardPurchase[]>;
  /** Unknown Pluggy ids are left out. */
  findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<CardPurchase[]>;
}
