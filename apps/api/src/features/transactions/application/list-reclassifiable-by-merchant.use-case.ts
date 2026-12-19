import { Inject, Injectable } from '@nestjs/common';
import { Transaction } from '../domain/transaction';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

@Injectable()
export class ListReclassifiableByMerchantUseCase {
  constructor(@Inject(TRANSACTION_READER) private readonly reader: TransactionReader) {}

  execute(merchantKey: string): Promise<Transaction[]> {
    return this.reader.findReclassifiableByMerchantKey(merchantKey);
  }
}
