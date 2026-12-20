import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';

@Entity({ name: 'card_billing_cycle' })
export class BillingCycleOrmEntity {
  @PrimaryColumn({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => AccountOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: AccountOrmEntity;

  @Column({ name: 'closing_day', type: 'smallint' })
  closingDay: number;

  @Column({ name: 'due_day', type: 'smallint' })
  dueDay: number;

  @Column({ name: 'months_from_closing_to_due', type: 'smallint' })
  monthsFromClosingToDue: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
