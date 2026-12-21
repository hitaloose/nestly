import { Inject, Injectable } from '@nestjs/common';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { BillPaymentMatcher, CardBillPayment } from '../domain/bill-payment-matcher';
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

/** Everything the bank sent about one item, not imported yet. */
export interface FetchedItem {
  item: BankItem;
  accounts: readonly FetchedAccount[];
  syncedAt: Date;
}

export interface ItemSyncResult {
  item: BankItem;
  createdIds: string[];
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

  async fetch({ itemId, institution }: ConfiguredItem): Promise<FetchedItem> {
    const syncedAt = this.clock.now();
    const item = withInstitution(await this.bank.fetchItem(itemId), institution);
    const accounts = await this.bank.fetchAccounts(itemId);
    return {
      item,
      accounts: await this.fetchAccountsData(accounts, syncWindowStart(syncedAt)),
      syncedAt,
    };
  }

  async import(
    { item, accounts, syncedAt }: FetchedItem,
    billPayments: BillPaymentMatcher,
  ): Promise<ItemSyncResult> {
    const result = await this.importer.import(item, accounts, billPayments);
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

/** The payments listed on the card bills of the item. */
export function billPaymentsOf({ accounts }: FetchedItem): CardBillPayment[] {
  return accounts.flatMap(({ bills }) =>
    bills.flatMap(({ payments }) =>
      payments.map(({ amountCents, paidOn }) => ({
        amountCents,
        paidOn: CalendarDate.parse(paidOn),
      })),
    ),
  );
}

function withInstitution(item: BankItem, institution: string | null): BankItem {
  return institution === null ? item : { ...item, institution };
}
