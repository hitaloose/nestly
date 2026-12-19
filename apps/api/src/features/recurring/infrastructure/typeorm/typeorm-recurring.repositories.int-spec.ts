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
import { describeMonthlyEntryRepositoryContract } from '../../testing/monthly-entry-repository.contract';
import {
  aRecurringExpense,
  anEstimatedExpense,
  HOME_CATEGORY_ID,
} from '../../testing/recurring-builders';
import { describeRecurringExpenseRepositoryContract } from '../../testing/recurring-expense-repository.contract';
import { MonthlyEntryOrmEntity } from './monthly-entry.orm-entity';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './recurring-value-version.orm-entity';
import { TypeormMonthlyEntryRepository } from './typeorm-monthly-entry.repository';
import { TypeormRecurringExpenseRepository } from './typeorm-recurring-expense.repository';

const ENTITIES = [
  CategoryOrmEntity,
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

  const expenseRepository = () =>
    new TypeormRecurringExpenseRepository(dataSource.getRepository(RecurringExpenseOrmEntity));

  describe('TypeormRecurringExpenseRepository', () => {
    describeRecurringExpenseRepositoryContract(async () => {
      await resetWithHomeCategory();
      return expenseRepository();
    });
  });

  describe('TypeormMonthlyEntryRepository', () => {
    describeMonthlyEntryRepositoryContract(async () => {
      await resetWithHomeCategory();
      await expenseRepository().save(aRecurringExpense());
      await expenseRepository().save(anEstimatedExpense());
      return new TypeormMonthlyEntryRepository(dataSource.getRepository(MonthlyEntryOrmEntity));
    });
  });
});
