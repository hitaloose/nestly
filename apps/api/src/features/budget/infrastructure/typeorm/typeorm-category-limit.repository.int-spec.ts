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
  describeCategoryLimitRepositoryContract,
  LEISURE_CATEGORY_ID,
  MARKET_CATEGORY_ID,
} from '../../testing/category-limit-repository.contract';
import { CategoryLimitOrmEntity } from './category-limit.orm-entity';
import { TypeormCategoryLimitRepository } from './typeorm-category-limit.repository';

describe('TypeormCategoryLimitRepository (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase([CategoryOrmEntity, CategoryLimitOrmEntity]);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  async function resetWithCategories(): Promise<void> {
    await dataSource.query('TRUNCATE TABLE category CASCADE');
    const categories = new TypeormCategoryRepository(dataSource.getRepository(CategoryOrmEntity));
    for (const [id, name] of [
      [MARKET_CATEGORY_ID, 'Mercado'],
      [LEISURE_CATEGORY_ID, 'Lazer'],
    ] as const) {
      await categories.save(
        Category.create({
          id,
          name: CategoryName.create(name),
          color: CategoryColor.create('#2A5F96'),
        }),
      );
    }
  }

  describeCategoryLimitRepositoryContract(async () => {
    await resetWithCategories();
    return new TypeormCategoryLimitRepository(dataSource.getRepository(CategoryLimitOrmEntity));
  });
});
