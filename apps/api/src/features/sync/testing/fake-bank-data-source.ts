import {
  BankAccount,
  BankBill,
  BankDataSource,
  BankItem,
  BankTransaction,
} from '../application/ports/bank-data-source';

export interface FakeBankItem {
  item: BankItem;
  accounts: BankAccount[];
  transactions: BankTransaction[];
  bills?: BankBill[];
}

export class FakeBankDataSource implements BankDataSource {
  private readonly items = new Map<string, FakeBankItem>();
  readonly transactionRequests: Array<{ pluggyAccountId: string; from: string }> = [];
  readonly billRequests: string[] = [];
  private pendingFetch: Promise<void> | null = null;
  private nextFetchError: Error | null = null;

  addItem(fake: FakeBankItem): void {
    this.items.set(fake.item.itemId, fake);
  }

  /** Makes fetchItem wait until the given promise settles, to observe a sync in progress. */
  holdFetchesUntil(release: Promise<void>): void {
    this.pendingFetch = release;
  }

  failNextFetch(error: Error): void {
    this.nextFetchError = error;
  }

  async fetchItem(itemId: string): Promise<BankItem> {
    await this.pendingFetch;
    this.throwPendingError();
    return this.itemOrFail(itemId).item;
  }

  async fetchAccounts(itemId: string): Promise<BankAccount[]> {
    return this.itemOrFail(itemId).accounts;
  }

  async fetchTransactions(pluggyAccountId: string, from: string): Promise<BankTransaction[]> {
    this.transactionRequests.push({ pluggyAccountId, from });
    return [...this.items.values()]
      .flatMap((fake) => fake.transactions)
      .filter((transaction) => transaction.pluggyAccountId === pluggyAccountId);
  }

  async fetchBills(pluggyAccountId: string): Promise<BankBill[]> {
    this.billRequests.push(pluggyAccountId);
    return [...this.items.values()]
      .flatMap((fake) => fake.bills ?? [])
      .filter((bill) => bill.pluggyAccountId === pluggyAccountId);
  }

  private throwPendingError(): void {
    const error = this.nextFetchError;
    this.nextFetchError = null;
    if (error) {
      throw error;
    }
  }

  private itemOrFail(itemId: string): FakeBankItem {
    const fake = this.items.get(itemId);
    if (!fake) {
      throw new Error(`Unknown fake Pluggy item ${itemId}`);
    }
    return fake;
  }
}
