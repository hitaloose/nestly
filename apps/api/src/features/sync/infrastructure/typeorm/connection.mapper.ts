import { Connection } from '../../domain/connection';
import { ConnectionOrmEntity } from './connection.orm-entity';

export function toConnection(entity: ConnectionOrmEntity): Connection {
  return Connection.restore({
    itemId: entity.itemId,
    institution: entity.institution,
    status: entity.status,
    consentExpiresAt: entity.consentExpiresAt,
    lastSyncedAt: entity.lastSyncedAt,
  });
}

export function toConnectionOrmEntity(connection: Connection): ConnectionOrmEntity {
  const entity = new ConnectionOrmEntity();
  entity.itemId = connection.itemId;
  entity.institution = connection.institution;
  entity.status = connection.status;
  entity.consentExpiresAt = connection.consentExpiresAt;
  entity.lastSyncedAt = connection.lastSyncedAt;
  return entity;
}
