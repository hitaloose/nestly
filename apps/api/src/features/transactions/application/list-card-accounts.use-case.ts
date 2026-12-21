import { Inject, Injectable } from '@nestjs/common';
import { Account } from '../domain/account';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';

const PT_BR = 'pt-BR';

/** The credit cards, by bank and then by name. */
@Injectable()
export class ListCardAccountsUseCase {
  constructor(@Inject(ACCOUNT_READER) private readonly accountReader: AccountReader) {}

  async execute(): Promise<Account[]> {
    const cards = await this.accountReader.findByKind('credit_card');
    return cards.sort(
      (first, second) =>
        first.institution.localeCompare(second.institution, PT_BR) ||
        first.name.localeCompare(second.name, PT_BR),
    );
  }
}
