import { Inject, Injectable } from '@nestjs/common';
import { findTransactionOrFail } from './find-transaction-or-fail';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';
import { TRANSACTION_WRITER, TransactionWriter } from './ports/transaction.writer';

/** The user leaves a purchase out of every total; it stays listed. */
@Injectable()
export class IgnoreTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly reader: TransactionReader,
    @Inject(TRANSACTION_WRITER) private readonly writer: TransactionWriter,
  ) {}

  async execute(transactionId: string): Promise<void> {
    const transaction = await findTransactionOrFail(this.reader, transactionId);
    transaction.ignore();
    await this.writer.saveMany([transaction]);
  }
}
