import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';

const MIGRATIONS_GLOB = join(__dirname, 'migrations', '*.{ts,js}');

export function buildTypeormOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    migrations: [MIGRATIONS_GLOB],
    synchronize: false,
  };
}
