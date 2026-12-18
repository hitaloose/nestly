import { ConnectionStatus } from '@nestly/shared';
import { Column, Entity, PrimaryColumn } from 'typeorm';

const STATUS_LENGTH = 20;

@Entity({ name: 'pluggy_connection' })
export class ConnectionOrmEntity {
  @PrimaryColumn({ name: 'item_id', type: 'varchar' })
  itemId: string;

  @Column({ type: 'varchar' })
  institution: string;

  @Column({ type: 'varchar', length: STATUS_LENGTH })
  status: ConnectionStatus;

  @Column({ name: 'consent_expires_at', type: 'timestamptz', nullable: true })
  consentExpiresAt: Date | null;

  @Column({ name: 'last_synced_at', type: 'timestamptz' })
  lastSyncedAt: Date;
}
