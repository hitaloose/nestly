import { Inject, Injectable } from '@nestjs/common';
import { Account } from '../domain/account';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';

/** Unknown ids are left out. */
@Injectable()
export class ListAccountsByIdsUseCase {
  constructor(@Inject(ACCOUNT_READER) private readonly accountReader: AccountReader) {}

  execute(ids: readonly string[]): Promise<Account[]> {
    return this.accountReader.findByIds(ids);
  }
}
