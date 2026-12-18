import { Transaction } from '../../domain/transaction';

export const TRANSACTION_WRITER = Symbol('TransactionWriter');

export interface TransactionWriter {
  saveMany(transactions: readonly Transaction[]): Promise<void>;
}
