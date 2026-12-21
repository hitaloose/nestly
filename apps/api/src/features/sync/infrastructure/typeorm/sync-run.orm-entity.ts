import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SyncRunTransactionOrmEntity } from './sync-run-transaction.orm-entity';

@Entity({ name: 'sync_run' })
export class SyncRunOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt: Date;

  @Column({ name: 'finished_at', type: 'timestamptz' })
  finishedAt: Date;

  @Column({ type: 'integer' })
  updated: number;

  @OneToMany(() => SyncRunTransactionOrmEntity, (created) => created.syncRun)
  createdTransactions?: SyncRunTransactionOrmEntity[];
}
