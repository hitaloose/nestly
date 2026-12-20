import { Inject, Injectable } from '@nestjs/common';
import { PluggyClient } from 'pluggy-sdk';
import {
  BankAccount,
  BankBill,
  BankDataSource,
  BankItem,
  BankTransaction,
} from '../../application/ports/bank-data-source';
import { toBankAccount, toBankBill, toBankItem, toBankTransaction } from './pluggy-mappers';

export const PLUGGY_API = Symbol('PluggyApi');

/** The slice of the SDK the app uses, so tests can replace it. */
export type PluggyApi = Pick<
  PluggyClient,
  'fetchItem' | 'fetchAccounts' | 'fetchAllTransactions' | 'fetchCreditCardBills'
>;

const FIRST_PAGE = 1;

@Injectable()
export class PluggyBankDataSource implements BankDataSource {
  constructor(@Inject(PLUGGY_API) private readonly api: PluggyApi) {}

  async fetchItem(itemId: string): Promise<BankItem> {
    return toBankItem(await this.api.fetchItem(itemId));
  }

  async fetchAccounts(itemId: string): Promise<BankAccount[]> {
    const page = await this.api.fetchAccounts(itemId);
    return page.results.map(toBankAccount);
  }

  async fetchTransactions(pluggyAccountId: string, from: string): Promise<BankTransaction[]> {
    const transactions = await this.api.fetchAllTransactions(pluggyAccountId, { dateFrom: from });
    return transactions.map(toBankTransaction);
  }

  async fetchBills(pluggyAccountId: string): Promise<BankBill[]> {
    const bills: BankBill[] = [];
    for (let page = FIRST_PAGE, totalPages = FIRST_PAGE; page <= totalPages; page += 1) {
      const response = await this.api.fetchCreditCardBills(pluggyAccountId, { page });
      bills.push(...response.results.map((bill) => toBankBill(bill, pluggyAccountId)));
      totalPages = response.totalPages;
    }
    return bills;
  }
}
