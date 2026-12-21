import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { CategoryColor } from '../../categories/domain/category-color';
import { CategoryName } from '../../categories/domain/category-name';
import { InMemoryCategoryRepository } from '../../categories/testing/in-memory-category.repository';
import { FakeClock } from '../../../shared/testing/fake-clock';
import { ChargeableEntriesCollector } from '../application/chargeable-entries-collector';
import { LinkCardChargesUseCase } from '../application/link-card-charges.use-case';
import { MonthEntriesProvider } from '../application/month-entries-provider';
import { MonthlyEntryFactory } from '../application/monthly-entry-factory';
import { MonthlyEntryGenerator } from '../application/monthly-entry-generator';
import { RecurringExpenseSaver } from '../application/recurring-expense-saver';
import { UnlinkedPurchasesFinder } from '../application/unlinked-purchases-finder';
import { InMemoryMonthlyEntryRepository } from './in-memory-monthly-entry.repository';
import { InMemoryPaymentPurchaseReader } from './in-memory-payment-purchase.reader';
import { InMemoryRecurringCardReader } from './in-memory-recurring-card.reader';
import { InMemoryRecurringExpenseRepository } from './in-memory-recurring-expense.repository';
import { HOME_CATEGORY_ID, NUBANK_CARD_ID } from './recurring-builders';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
export const NOW = new Date('2026-12-19T12:00:00.000Z');
export const ARCHIVED_CATEGORY_ID = '2d9a5c74-3b65-4f70-9c2e-8b3d4e5f6a73';
export { NUBANK_CARD_ID };
export const SUBSCRIPTIONS_CATEGORY_ID = '3eab6d85-4c76-4081-8d3f-9c4e5f6a7b84';

export class RecurringTestWorld {
  readonly clock = new FakeClock(NOW);
  readonly categories = new InMemoryCategoryRepository();
  readonly expenses = new InMemoryRecurringExpenseRepository();
  readonly entries = new InMemoryMonthlyEntryRepository();
  readonly cards = new InMemoryRecurringCardReader();
  readonly purchases = new InMemoryPaymentPurchaseReader();
  readonly listCategories = new ListCategoriesUseCase(this.categories);
  readonly getActiveCategory = new GetActiveCategoryUseCase(this.categories);

  readonly linkCardCharges = this.buildLinkCardCharges();
  readonly expenseSaver = new RecurringExpenseSaver(this.expenses, this.linkCardCharges);

  addNubankCard(): void {
    this.cards.add({ id: NUBANK_CARD_ID, institution: 'Nubank', name: 'Ultravioleta' });
  }

  async addDefaultCategories(): Promise<void> {
    await this.addCategory(HOME_CATEGORY_ID, 'Moradia', '#0F5E54');
    await this.addCategory(SUBSCRIPTIONS_CATEGORY_ID, 'Assinaturas', '#1F6F8B');
    const pets = await this.addCategory(ARCHIVED_CATEGORY_ID, 'Pets', '#7A5F17');
    pets.archive(NOW);
    await this.categories.save(pets);
  }

  private buildLinkCardCharges(): LinkCardChargesUseCase {
    const factory = new MonthlyEntryFactory(this.entries);
    const generator = new MonthlyEntryGenerator(this.entries, this.entries, factory);
    return new LinkCardChargesUseCase(
      new ChargeableEntriesCollector(
        this.expenses,
        new MonthEntriesProvider(generator, factory, this.clock),
        this.clock,
      ),
      new UnlinkedPurchasesFinder(this.purchases, this.entries),
      this.entries,
    );
  }

  private async addCategory(id: string, name: string, color: string): Promise<Category> {
    const category = Category.create({
      id,
      name: CategoryName.create(name),
      color: CategoryColor.create(color),
    });
    await this.categories.save(category);
    return category;
  }
}
