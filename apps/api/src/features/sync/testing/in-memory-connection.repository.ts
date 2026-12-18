import { Connection, ConnectionProps } from '../domain/connection';
import { ConnectionReader } from '../application/ports/connection.reader';
import { ConnectionWriter } from '../application/ports/connection.writer';

export class InMemoryConnectionRepository implements ConnectionReader, ConnectionWriter {
  private readonly snapshots = new Map<string, ConnectionProps>();

  async findAll(): Promise<Connection[]> {
    return [...this.snapshots.values()].map((snapshot) => Connection.restore(snapshot));
  }

  async findByItemId(itemId: string): Promise<Connection | null> {
    const snapshot = this.snapshots.get(itemId);
    return snapshot ? Connection.restore(snapshot) : null;
  }

  async save(connection: Connection): Promise<void> {
    this.snapshots.set(connection.itemId, {
      itemId: connection.itemId,
      institution: connection.institution,
      status: connection.status,
      consentExpiresAt: connection.consentExpiresAt,
      lastSyncedAt: connection.lastSyncedAt,
    });
  }
}
