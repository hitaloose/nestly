import { Injectable } from '@nestjs/common';
import { ListCardAccountsUseCase } from '../../../transactions/application/list-card-accounts.use-case';
import { RecurringCard, RecurringCardReader } from '../../application/ports/recurring-card.reader';

/** Reads the credit cards through the use case the transactions feature exports. */
@Injectable()
export class TransactionsRecurringCardReader implements RecurringCardReader {
  constructor(private readonly listCardAccounts: ListCardAccountsUseCase) {}

  async findAll(): Promise<RecurringCard[]> {
    const cards = await this.listCardAccounts.execute();
    return cards.map(({ id, institution, name }) => ({ id, institution, name }));
  }
}
