import { Inject, Injectable } from '@nestjs/common';
import { Account } from '../domain/account';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';

/** Unknown Pluggy ids are left out. */
@Injectable()
export class ListAccountsByPluggyIdsUseCase {
  constructor(@Inject(ACCOUNT_READER) private readonly accountReader: AccountReader) {}

  execute(pluggyAccountIds: readonly string[]): Promise<Account[]> {
    return this.accountReader.findByPluggyIds(pluggyAccountIds);
  }
}
