import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../config/environment';
import { buildTypeormOptions } from './typeorm-options';

// Used only by the TypeORM CLI (migration:generate / migration:run).
const ENTITIES_GLOB = join(__dirname, '..', '..', '..', 'features', '**', '*.orm-entity.{ts,js}');

const environment = validateEnvironment(process.env);

export default new DataSource({
  ...buildTypeormOptions(environment.DATABASE_URL),
  entities: [ENTITIES_GLOB],
});
