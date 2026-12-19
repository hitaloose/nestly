import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { CategoryColor } from '../../categories/domain/category-color';
import { CategoryName } from '../../categories/domain/category-name';
import { InMemoryCategoryRepository } from '../../categories/testing/in-memory-category.repository';
import { GetTransactionUseCase } from '../../transactions/application/get-transaction.use-case';
import { ListReclassifiableByMerchantUseCase } from '../../transactions/application/list-reclassifiable-by-merchant.use-case';
import { ListUnclassifiedTransactionsUseCase } from '../../transactions/application/list-unclassified-transactions.use-case';
import { SaveTransactionClassificationsUseCase } from '../../transactions/application/save-transaction-classifications.use-case';
import { InMemoryAccountRepository } from '../../transactions/testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../../transactions/testing/in-memory-transaction.repository';
import { FakeTransactionClassifier } from './fake-transaction-classifier';
import { InMemoryMerchantRuleRepository } from './in-memory-merchant-rule.repository';

const ARCHIVED_AT = new Date('2026-12-18T13:00:00.000Z');
const ANY_COLOR = '#2A5F96';

/** Everything the classification use cases depend on, wired with in-memory fakes. */
export class ClassificationTestWorld {
  readonly accounts = new InMemoryAccountRepository();
  readonly transactions = new InMemoryTransactionRepository();
  readonly categories = new InMemoryCategoryRepository();
  readonly rules = new InMemoryMerchantRuleRepository();
  readonly classifier = new FakeTransactionClassifier();

  readonly listCategories = new ListCategoriesUseCase(this.categories);
  readonly getActiveCategory = new GetActiveCategoryUseCase(this.categories);
  readonly listUnclassified = new ListUnclassifiedTransactionsUseCase(
    this.transactions,
    this.accounts,
  );
  readonly listReclassifiable = new ListReclassifiableByMerchantUseCase(this.transactions);
  readonly getTransaction = new GetTransactionUseCase(this.transactions);
  readonly saveClassifications = new SaveTransactionClassificationsUseCase(
    this.transactions,
    this.transactions,
  );

  async addCategory(id: string, name: string): Promise<Category> {
    const category = Category.create({
      id,
      name: CategoryName.create(name),
      color: CategoryColor.create(ANY_COLOR),
    });
    await this.categories.save(category);
    return category;
  }

  async addArchivedCategory(id: string, name: string): Promise<Category> {
    const category = await this.addCategory(id, name);
    category.archive(ARCHIVED_AT);
    await this.categories.save(category);
    return category;
  }
}
