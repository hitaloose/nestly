import { DataSource } from 'typeorm';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { TypeormCategoryRepository } from '../../../categories/infrastructure/typeorm/typeorm-category.repository';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import { describeMerchantRuleRepositoryContract } from '../../testing/merchant-rule-repository.contract';
import { MerchantRuleOrmEntity } from './merchant-rule.orm-entity';
import { TypeormMerchantRuleRepository } from './typeorm-merchant-rule.repository';

describe('TypeormMerchantRuleRepository (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase([CategoryOrmEntity, MerchantRuleOrmEntity]);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  describeMerchantRuleRepositoryContract(async () => {
    await dataSource.query('TRUNCATE TABLE "merchant_rule", "category" CASCADE');
    return {
      rules: new TypeormMerchantRuleRepository(dataSource.getRepository(MerchantRuleOrmEntity)),
      categories: new TypeormCategoryRepository(dataSource.getRepository(CategoryOrmEntity)),
    };
  });

  it('enforces one rule per merchant in the database', async () => {
    await dataSource.query('TRUNCATE TABLE "merchant_rule", "category" CASCADE');
    await dataSource.query(
      `INSERT INTO category (id, name, normalized_name, color)
       VALUES ('b194a2cd-d5e6-47f8-8019-3b4c5d6e7f89', 'Restaurantes', 'restaurantes', '#A4541A')`,
    );
    const insert = (id: string) =>
      dataSource.query(
        `INSERT INTO merchant_rule (id, merchant_key, category_id)
         VALUES ($1, 'ifood', 'b194a2cd-d5e6-47f8-8019-3b4c5d6e7f89')`,
        [id],
      );
    await insert('d3b6c4ef-f708-491a-a23b-5d6e7f8091a2');

    await expect(insert('e4c7d5f0-0819-4a2b-b34c-6e7f8091a2b3')).rejects.toThrow();
  });
});
