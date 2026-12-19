import { Transaction } from '../domain/transaction';
import { TransactionNotFoundError } from '../domain/transaction-errors';
import { TransactionReader } from './ports/transaction.reader';

export async function findTransactionOrFail(
  reader: TransactionReader,
  id: string,
): Promise<Transaction> {
  const transaction = await reader.findById(id);
  if (!transaction) {
    throw new TransactionNotFoundError(id);
  }
  return transaction;
}
