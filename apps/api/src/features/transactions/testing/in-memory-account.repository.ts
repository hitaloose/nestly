import { AccountKind } from '@nestly/shared';
import { Account, AccountProps } from '../domain/account';
import { AccountReader } from '../application/ports/account.reader';
import { AccountWriter } from '../application/ports/account.writer';

export class InMemoryAccountRepository implements AccountReader, AccountWriter {
  private readonly snapshots = new Map<string, AccountProps>();

  async findByIds(ids: readonly string[]): Promise<Account[]> {
    return this.restoreWhere((snapshot) => ids.includes(snapshot.id));
  }

  async findByPluggyIds(pluggyAccountIds: readonly string[]): Promise<Account[]> {
    return this.restoreWhere((snapshot) => pluggyAccountIds.includes(snapshot.pluggyAccountId));
  }

  async findByKind(kind: AccountKind): Promise<Account[]> {
    return this.restoreWhere((snapshot) => snapshot.kind === kind);
  }

  async saveMany(accounts: readonly Account[]): Promise<void> {
    for (const account of accounts) {
      this.snapshots.set(account.id, snapshotOf(account));
    }
  }

  private restoreWhere(matches: (snapshot: AccountProps) => boolean): Account[] {
    return [...this.snapshots.values()]
      .filter(matches)
      .map((snapshot) => Account.restore(snapshot));
  }
}

function snapshotOf(account: Account): AccountProps {
  return {
    id: account.id,
    pluggyAccountId: account.pluggyAccountId,
    institution: account.institution,
    kind: account.kind,
    name: account.name,
  };
}
