import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Account } from '../domain/account';
import { IncomingAccount } from './import-transactions.command';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { ACCOUNT_WRITER, AccountWriter } from './ports/account.writer';

@Injectable()
export class AccountUpserter {
  constructor(
    @Inject(ACCOUNT_READER) private readonly reader: AccountReader,
    @Inject(ACCOUNT_WRITER) private readonly writer: AccountWriter,
  ) {}

  /** Saves the incoming accounts and answers them indexed by Pluggy account id. */
  async upsert(incoming: readonly IncomingAccount[]): Promise<Map<string, Account>> {
    const existing = await this.reader.findByPluggyIds(
      incoming.map((account) => account.pluggyAccountId),
    );
    const byPluggyId = new Map(existing.map((account) => [account.pluggyAccountId, account]));
    for (const account of incoming) {
      byPluggyId.set(
        account.pluggyAccountId,
        mergeAccount(byPluggyId.get(account.pluggyAccountId), account),
      );
    }
    await this.writer.saveMany([...byPluggyId.values()]);
    return byPluggyId;
  }
}

function mergeAccount(existing: Account | undefined, incoming: IncomingAccount): Account {
  if (!existing) {
    return Account.create({ id: randomUUID(), ...incoming });
  }
  existing.updateDetails({ institution: incoming.institution, name: incoming.name });
  return existing;
}
