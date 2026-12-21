import { DataSource } from 'typeorm';
import { Category } from '../../../categories/domain/category';
import { CategoryColor } from '../../../categories/domain/category-color';
import { CategoryName } from '../../../categories/domain/category-name';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { TypeormCategoryRepository } from '../../../categories/infrastructure/typeorm/typeorm-category.repository';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import {
  describeMonthlyEntryRepositoryContract,
  ENERGY_BOLETO_ID,
  RENT_PIX_ID,
} from '../../testing/monthly-entry-repository.contract';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  HOME_CATEGORY_ID,
  RENT_ID,
} from '../../testing/recurring-builders';
import {
  CARD_ID,
  describeRecurringExpenseRepositoryContract,
} from '../../testing/recurring-expense-repository.contract';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { MonthlyEntryOrmEntity } from './monthly-entry.orm-entity';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './recurring-value-version.orm-entity';
import { TypeormMonthlyEntryRepository } from './typeorm-monthly-entry.repository';
import { TypeormRecurringExpenseRepository } from './typeorm-recurring-expense.repository';

const ENTITIES = [
  CategoryOrmEntity,
  AccountOrmEntity,
  TransactionOrmEntity,
  RecurringExpenseOrmEntity,
  RecurringValueVersionOrmEntity,
  MonthlyEntryOrmEntity,
];

describe('TypeORM recurring repositories (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase(ENTITIES);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  async function resetWithHomeCategory(): Promise<void> {
    await dataSource.query('TRUNCATE TABLE category, recurring_expense CASCADE');
    await new TypeormCategoryRepository(dataSource.getRepository(CategoryOrmEntity)).save(
      Category.create({
        id: HOME_CATEGORY_ID,
        name: CategoryName.create('Moradia'),
        color: CategoryColor.create('#0F5E54'),
      }),
    );
  }

  async function insertCard(): Promise<void> {
    await dataSource.query('TRUNCATE TABLE account CASCADE');
    await dataSource.query(
      `INSERT INTO account (id, pluggy_account_id, institution, kind, name)
       VALUES ($1, 'pluggy-account', 'Nubank', 'credit_card', 'Ultravioleta')`,
      [CARD_ID],
    );
  }

  async function insertPurchases(): Promise<void> {
    await insertCard();
    for (const id of [RENT_PIX_ID, ENERGY_BOLETO_ID]) {
      await dataSource.query(
        `INSERT INTO transaction
           (id, pluggy_transaction_id, account_id, description, merchant_key, amount_cents,
            occurred_on, pluggy_status, classification_status)
         VALUES ($1, $2, $3, 'Pix', 'pix', 180000, '2026-12-05', 'posted', 'unclassified')`,
        [id, `pluggy-${id}`, CARD_ID],
      );
    }
  }

  const expenseRepository = () =>
    new TypeormRecurringExpenseRepository(dataSource.getRepository(RecurringExpenseOrmEntity));

  describe('TypeormRecurringExpenseRepository', () => {
    describeRecurringExpenseRepositoryContract(async () => {
      await resetWithHomeCategory();
      await insertCard();
      return expenseRepository();
    });

    describe('deleting an expense with entries', () => {
      const entryRepository = () =>
        new TypeormMonthlyEntryRepository(dataSource.getRepository(MonthlyEntryOrmEntity));

      beforeEach(async () => {
        await resetWithHomeCategory();
        await expenseRepository().save(aRecurringExpense());
      });

      it('deletes its open entries and value versions', async () => {
        await entryRepository().save(aMonthlyEntry());

        await expenseRepository().deleteWithOpenEntries(RENT_ID);

        expect(await dataSource.getRepository(MonthlyEntryOrmEntity).count()).toBe(0);
        expect(await dataSource.getRepository(RecurringValueVersionOrmEntity).count()).toBe(0);
      });

      it('deletes nothing when an entry was settled meanwhile', async () => {
        const openEntryId = '8d4c3f6b-ae50-4b12-9d9e-4f5a6b7c8d94';
        await entryRepository().save(aMonthlyEntry({ month: '2026-11', actualCents: 180000 }));
        await entryRepository().save(aMonthlyEntry({ id: openEntryId }));

        await expect(expenseRepository().deleteWithOpenEntries(RENT_ID)).rejects.toThrow();

        expect(await expenseRepository().findById(RENT_ID)).not.toBeNull();
        expect(await entryRepository().findById(openEntryId)).not.toBeNull();
      });
    });
  });

  describe('TypeormMonthlyEntryRepository', () => {
    describeMonthlyEntryRepositoryContract(async () => {
      await resetWithHomeCategory();
      await insertPurchases();
      await expenseRepository().save(aRecurringExpense());
      await expenseRepository().save(anEstimatedExpense());
      return new TypeormMonthlyEntryRepository(dataSource.getRepository(MonthlyEntryOrmEntity));
    });
  });
});
