import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { readDatabaseUrl } from '../config/environment';
import { buildTypeormOptions } from './typeorm-options';

// Used only by the TypeORM CLI (migration:generate / migration:run).
const ENTITIES_GLOB = join(__dirname, '..', '..', '..', 'features', '**', '*.orm-entity.{ts,js}');

export default new DataSource({
  ...buildTypeormOptions(readDatabaseUrl(process.env)),
  entities: [ENTITIES_GLOB],
});
