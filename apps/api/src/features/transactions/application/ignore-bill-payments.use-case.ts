import { Inject, Injectable } from '@nestjs/common';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';
import { TRANSACTION_WRITER, TransactionWriter } from './ports/transaction.writer';

/**
 * Ignores the stored purchases the sync now recognizes as card bill payments: they were imported
 * before the bill listed the payment. Unknown Pluggy ids are skipped.
 */
@Injectable()
export class IgnoreBillPaymentsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly reader: TransactionReader,
    @Inject(TRANSACTION_WRITER) private readonly writer: TransactionWriter,
  ) {}

  async execute(pluggyTransactionIds: readonly string[]): Promise<void> {
    if (pluggyTransactionIds.length === 0) {
      return;
    }
    const stored = await this.reader.findByPluggyIds(pluggyTransactionIds);
    stored.forEach((transaction) => transaction.ignoreAsBillPayment());
    await this.writer.saveMany(stored);
  }
}
