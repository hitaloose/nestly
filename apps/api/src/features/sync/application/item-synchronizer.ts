import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { syncWindowStart } from '../domain/sync-window';
import { BankDataImporter, FetchedAccount } from './bank-data-importer';
import {
  BANK_DATA_SOURCE,
  BankAccount,
  BankBill,
  BankDataSource,
  BankItem,
} from './ports/bank-data-source';
import { ConfiguredItem } from './ports/sync-config';

export interface ItemSyncResult {
  item: BankItem;
  created: number;
  updated: number;
  syncedAt: Date;
}

@Injectable()
export class ItemSynchronizer {
  constructor(
    @Inject(BANK_DATA_SOURCE) private readonly bank: BankDataSource,
    private readonly importer: BankDataImporter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async sync({ itemId, institution }: ConfiguredItem): Promise<ItemSyncResult> {
    const syncedAt = this.clock.now();
    const item = withInstitution(await this.bank.fetchItem(itemId), institution);
    const accounts = await this.bank.fetchAccounts(itemId);
    const fetched = await this.fetchAccountsData(accounts, syncWindowStart(syncedAt));
    const result = await this.importer.import(item, fetched);
    return { item, ...result, syncedAt };
  }

  private async fetchAccountsData(
    accounts: readonly BankAccount[],
    from: string,
  ): Promise<FetchedAccount[]> {
    const fetched: FetchedAccount[] = [];
    for (const account of accounts) {
      const transactions = await this.bank.fetchTransactions(account.pluggyAccountId, from);
      fetched.push({ account, transactions, bills: await this.fetchBills(account) });
    }
    return fetched;
  }

  private async fetchBills(account: BankAccount): Promise<BankBill[]> {
    return account.kind === 'credit_card' ? this.bank.fetchBills(account.pluggyAccountId) : [];
  }
}

function withInstitution(item: BankItem, institution: string | null): BankItem {
  return institution === null ? item : { ...item, institution };
}
