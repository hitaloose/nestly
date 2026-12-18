import { Connection } from '../../domain/connection';

export const CONNECTION_READER = Symbol('ConnectionReader');

export interface ConnectionReader {
  findAll(): Promise<Connection[]>;
  findByItemId(itemId: string): Promise<Connection | null>;
}
