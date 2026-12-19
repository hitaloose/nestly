import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { Account } from '../domain/account';
import { sortTransactionsByNewest } from '../domain/sort-transactions-by-newest';
import { sumTransactionAmounts } from '../domain/sum-transaction-amounts';
import { Transaction } from '../domain/transaction';
import { AccountsById, accountOf, findAccountsOf } from './accounts-of-transactions';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

export interface MonthTransactionItem {
  transaction: Transaction;
  account: Account;
  category: Category | null;
  suggestedCategories: Category[];
}

export interface MonthTransactions {
  month: YearMonth;
  total: Money;
  items: MonthTransactionItem[];
}

@Injectable()
export class ListMonthTransactionsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(ACCOUNT_READER) private readonly accountReader: AccountReader,
    private readonly listCategories: ListCategoriesUseCase,
  ) {}

  async execute(month: YearMonth): Promise<MonthTransactions> {
    const transactions = sortTransactionsByNewest(await this.transactionReader.findByMonth(month));
    const accounts = await findAccountsOf(this.accountReader, transactions);
    const categories = await this.findCategoriesById();
    return {
      month,
      total: sumTransactionAmounts(transactions),
      items: transactions.map((transaction) => toMonthItem(transaction, accounts, categories)),
    };
  }

  private async findCategoriesById(): Promise<Map<string, Category>> {
    const categories = await this.listCategories.execute();
    return new Map(categories.map((category) => [category.id, category]));
  }
}

function toMonthItem(
  transaction: Transaction,
  accounts: AccountsById,
  categories: ReadonlyMap<string, Category>,
): MonthTransactionItem {
  const account = accountOf(accounts, transaction);
  const category = transaction.categoryId ? categories.get(transaction.categoryId) : undefined;
  return {
    transaction,
    account,
    category: category ?? null,
    suggestedCategories: findSuggestedCategories(transaction, categories),
  };
}

function findSuggestedCategories(
  transaction: Transaction,
  categories: ReadonlyMap<string, Category>,
): Category[] {
  return transaction.suggestedCategoryIds.flatMap((id) => {
    const category = categories.get(id);
    return category ? [category] : [];
  });
}
