import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { buildTypeormOptions } from '../../../../shared/infrastructure/database/typeorm-options';
import { describeCategoryRepositoryContract } from '../../testing/category-repository.contract';
import { CategoryOrmEntity } from './category.orm-entity';
import { TypeormCategoryRepository } from './typeorm-category.repository';

describe('TypeormCategoryRepository (integration)', () => {
  let container: StartedPostgreSqlContainer;
  let dataSource: DataSource;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    dataSource = new DataSource({
      ...buildTypeormOptions(container.getConnectionUri()),
      entities: [CategoryOrmEntity],
    });
    await dataSource.initialize();
    await dataSource.runMigrations();
  });

  afterAll(async () => {
    await dataSource?.destroy();
    await container?.stop();
  });

  describeCategoryRepositoryContract(async () => {
    await dataSource.query('TRUNCATE TABLE category');
    return new TypeormCategoryRepository(dataSource.getRepository(CategoryOrmEntity));
  });

  it('enforces unique normalized names in the database', async () => {
    const insert = (id: string) =>
      dataSource.query(
        'INSERT INTO category (id, name, normalized_name, color) VALUES ($1, $2, $3, $4)',
        [id, 'Saúde', 'saude', '#B23A48'],
      );
    await dataSource.query('TRUNCATE TABLE category');
    await insert('2d9a5c74-3b65-4f70-9c2e-8b3d4e5f6a73');

    await expect(insert('3eab6d85-4c76-4081-8d3f-9c4e5f6a7b84')).rejects.toThrow();
  });
});
