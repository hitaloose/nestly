import { Account, Item, PageResponse, Transaction } from 'pluggy-sdk';
import accounts from './fixtures/accounts-nubank.json';
import item from './fixtures/item-nubank.json';
import cardTransactions from './fixtures/transactions-nubank-card.json';
import { PluggyApi, PluggyBankDataSource } from './pluggy-bank-data-source';

class FakePluggyApi implements PluggyApi {
  readonly transactionCalls: Array<{ accountId: string; dateFrom?: string }> = [];

  async fetchItem(id: string): Promise<Item> {
    return { ...(item as unknown as Item), id };
  }

  async fetchAccounts(): Promise<PageResponse<Account>> {
    return accounts as unknown as PageResponse<Account>;
  }

  async fetchAllTransactions(
    accountId: string,
    options?: { dateFrom?: string },
  ): Promise<Transaction[]> {
    this.transactionCalls.push({ accountId, dateFrom: options?.dateFrom });
    return cardTransactions as unknown as Transaction[];
  }
}

describe('PluggyBankDataSource', () => {
  let api: FakePluggyApi;
  let dataSource: PluggyBankDataSource;

  beforeEach(() => {
    api = new FakePluggyApi();
    dataSource = new PluggyBankDataSource(api);
  });

  it('fetches the item', async () => {
    expect((await dataSource.fetchItem('item-nubank')).institution).toBe('Nubank');
  });

  it('fetches every account of the item', async () => {
    const found = await dataSource.fetchAccounts('item-nubank');

    expect(found.map((account) => account.pluggyAccountId)).toEqual([
      'nubank-card',
      'nubank-checking',
    ]);
  });

  it('fetches every transaction since the given date through the cursor API', async () => {
    const found = await dataSource.fetchTransactions('nubank-card', '2026-09-19');

    expect(api.transactionCalls).toEqual([{ accountId: 'nubank-card', dateFrom: '2026-09-19' }]);
    expect(found.map((transaction) => transaction.pluggyTransactionId)).toEqual([
      'tx-ifood',
      'tx-magalu-3',
      'tx-steam',
    ]);
  });
});
