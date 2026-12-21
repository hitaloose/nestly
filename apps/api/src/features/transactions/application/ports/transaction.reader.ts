import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Transaction } from '../../domain/transaction';
import { TransactionFingerprint } from '../../domain/transaction-fingerprint';

export const TRANSACTION_READER = Symbol('TransactionReader');

export interface TransactionReader {
  findByMonth(month: YearMonth): Promise<Transaction[]>;
  /** Both ends of the period are included. */
  findInPeriod(from: CalendarDate, to: CalendarDate): Promise<Transaction[]>;
  findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]>;
  findByFingerprints(fingerprints: readonly TransactionFingerprint[]): Promise<Transaction[]>;
  findById(id: string): Promise<Transaction | null>;
  findByIds(ids: readonly string[]): Promise<Transaction[]>;
  findUnclassified(): Promise<Transaction[]>;
  findReclassifiableByMerchantKey(merchantKey: string): Promise<Transaction[]>;
}
