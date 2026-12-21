import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { SyncRunOrmEntity } from './sync-run.orm-entity';

/** A purchase created by a sync. */
@Entity({ name: 'sync_run_transaction' })
export class SyncRunTransactionOrmEntity {
  @PrimaryColumn({ name: 'sync_run_id', type: 'uuid' })
  syncRunId: string;

  @ManyToOne(() => SyncRunOrmEntity, (run) => run.createdTransactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sync_run_id' })
  syncRun?: SyncRunOrmEntity;

  @PrimaryColumn({ name: 'transaction_id', type: 'uuid' })
  transactionId: string;

  @ManyToOne(() => TransactionOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'transaction_id' })
  transaction?: TransactionOrmEntity;
}
