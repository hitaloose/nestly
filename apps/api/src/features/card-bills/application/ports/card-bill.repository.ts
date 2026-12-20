import { YearMonth } from '@nestly/shared';
import { CardBill } from '../../domain/card-bill';

export const CARD_BILL_READER = Symbol('CardBillReader');
export const CARD_BILL_WRITER = Symbol('CardBillWriter');

export interface CardBillReader {
  findByAccountId(accountId: string): Promise<CardBill[]>;
  findByMonth(month: YearMonth): Promise<CardBill[]>;
}

export interface CardBillWriter {
  saveMany(bills: readonly CardBill[]): Promise<void>;
}
