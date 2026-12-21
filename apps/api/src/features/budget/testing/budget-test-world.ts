import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { CategoryColor } from '../../categories/domain/category-color';
import { CategoryName } from '../../categories/domain/category-name';
import { InMemoryCategoryRepository } from '../../categories/testing/in-memory-category.repository';
import { CardContextLoader } from '../../recurring/application/card-context-loader';
import { ListBillPaymentsUseCase } from '../../recurring/application/list-bill-payments.use-case';
import { ListMonthlyEntriesUseCase } from '../../recurring/application/list-monthly-entries.use-case';
import { MonthEntriesProvider } from '../../recurring/application/month-entries-provider';
import { MonthlyBillAssembler } from '../../recurring/application/monthly-bill-assembler';
import { MonthlyEntryFactory } from '../../recurring/application/monthly-entry-factory';
import { MonthlyEntryGenerator } from '../../recurring/application/monthly-entry-generator';
import { InMemoryMonthlyEntryRepository } from '../../recurring/testing/in-memory-monthly-entry.repository';
import { InMemoryPaymentPurchaseReader } from '../../recurring/testing/in-memory-payment-purchase.reader';
import { InMemoryRecurringCardReader } from '../../recurring/testing/in-memory-recurring-card.reader';
import { InMemoryRecurringExpenseRepository } from '../../recurring/testing/in-memory-recurring-expense.repository';
import { IncomingTransaction } from '../../transactions/application/import-transactions.command';
import { ListMonthTransactionsUseCase } from '../../transactions/application/list-month-transactions.use-case';
import { Transaction } from '../../transactions/domain/transaction';
import { InMemoryAccountRepository } from '../../transactions/testing/in-memory-account.repository';
import { aPurchase, importPurchases } from '../../transactions/testing/import-purchases';
import { InMemoryTransactionRepository } from '../../transactions/testing/in-memory-transaction.repository';
import { FakeClock } from '../../../shared/testing/fake-clock';
import { MonthSpendingCollector } from '../application/month-spending-collector';
import { InMemoryCategoryLimitRepository } from './in-memory-category-limit.repository';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
export const NOW = new Date('2026-12-19T12:00:00.000Z');

export interface PurchaseInput extends Partial<IncomingTransaction> {
  pluggyTransactionId: string;
  categoryId?: string;
}

/** Real categories, transactions and recurring use cases over in-memory repositories. */
export class BudgetTestWorld {
  readonly clock = new FakeClock(NOW);
  readonly categories = new InMemoryCategoryRepository();
  readonly limits = new InMemoryCategoryLimitRepository();
  readonly accounts = new InMemoryAccountRepository();
  readonly transactions = new InMemoryTransactionRepository();
  readonly expenses = new InMemoryRecurringExpenseRepository();
  readonly entries = new InMemoryMonthlyEntryRepository();
  readonly listCategories = new ListCategoriesUseCase(this.categories);
  readonly getActiveCategory = new GetActiveCategoryUseCase(this.categories);
  readonly spendingCollector = new MonthSpendingCollector(
    new ListMonthTransactionsUseCase(this.transactions, this.accounts, this.listCategories),
    new ListBillPaymentsUseCase(this.entries, this.expenses),
    this.buildListMonthlyEntries(),
  );

  async addCategory(id: string, name: string): Promise<Category> {
    const category = Category.create({
      id,
      name: CategoryName.create(name),
      color: CategoryColor.create('#2A5F96'),
    });
    await this.categories.save(category);
    return category;
  }

  async archiveCategory(category: Category): Promise<void> {
    category.archive(NOW);
    await this.categories.save(category);
  }

  /** Imports purchases into a Nubank card, categorizing those that name a category. */
  async addPurchases(inputs: readonly PurchaseInput[]): Promise<Map<string, Transaction>> {
    const imported = await importPurchases(
      { accounts: this.accounts, transactions: this.transactions },
      inputs.map(({ categoryId: _categoryId, ...purchase }) => aPurchase(purchase)),
    );
    const categorized = inputs.flatMap((input) => categorize(imported, input));
    await this.transactions.saveMany(categorized);
    return imported;
  }

  private buildListMonthlyEntries(): ListMonthlyEntriesUseCase {
    const factory = new MonthlyEntryFactory(this.entries);
    const generator = new MonthlyEntryGenerator(this.entries, this.entries, factory);
    return new ListMonthlyEntriesUseCase(
      this.expenses,
      new MonthEntriesProvider(generator, factory, this.clock),
      new MonthlyBillAssembler(
        this.listCategories,
        new InMemoryPaymentPurchaseReader(),
        new CardContextLoader(new InMemoryRecurringCardReader(), this.clock),
      ),
    );
  }
}

function categorize(
  imported: ReadonlyMap<string, Transaction>,
  input: PurchaseInput,
): Transaction[] {
  const transaction = imported.get(input.pluggyTransactionId);
  if (!transaction || !input.categoryId) {
    return [];
  }
  transaction.categorizeManually(input.categoryId);
  return [transaction];
}
