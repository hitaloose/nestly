import { YearMonth } from '@nestly/shared';
import { Transaction } from '../../domain/transaction';

export const TRANSACTION_READER = Symbol('TransactionReader');

export interface TransactionReader {
  findByMonth(month: YearMonth): Promise<Transaction[]>;
  findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]>;
}
