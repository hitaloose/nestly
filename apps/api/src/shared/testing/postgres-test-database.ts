import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource, DataSourceOptions } from 'typeorm';
import { buildTypeormOptions } from '../infrastructure/database/typeorm-options';

const POSTGRES_IMAGE = 'postgres:17-alpine';

export interface PostgresTestDatabase {
  dataSource: DataSource;
  stop(): Promise<void>;
}

/** Starts a throwaway Postgres with every migration applied. */
export async function startPostgresTestDatabase(
  entities: NonNullable<DataSourceOptions['entities']>,
): Promise<PostgresTestDatabase> {
  const container = await new PostgreSqlContainer(POSTGRES_IMAGE).start();
  const dataSource = new DataSource({
    ...buildTypeormOptions(container.getConnectionUri()),
    entities,
  });
  await dataSource.initialize();
  await dataSource.runMigrations();
  return { dataSource, stop: () => stopDatabase(dataSource, container) };
}

async function stopDatabase(
  dataSource: DataSource,
  container: StartedPostgreSqlContainer,
): Promise<void> {
  await dataSource.destroy();
  await container.stop();
}

/** Starts the image used by both integration and e2e specs. */
export function startPostgresContainer(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer(POSTGRES_IMAGE).start();
}
