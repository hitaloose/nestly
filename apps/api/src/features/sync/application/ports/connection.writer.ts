import { Connection } from '../../domain/connection';

export const CONNECTION_WRITER = Symbol('ConnectionWriter');

export interface ConnectionWriter {
  save(connection: Connection): Promise<void>;
}
