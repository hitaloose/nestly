import { Inject, Injectable } from '@nestjs/common';
import { Transaction } from '../domain/transaction';
import { findTransactionOrFail } from './find-transaction-or-fail';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

@Injectable()
export class GetTransactionUseCase {
  constructor(@Inject(TRANSACTION_READER) private readonly reader: TransactionReader) {}

  execute(id: string): Promise<Transaction> {
    return findTransactionOrFail(this.reader, id);
  }
}
