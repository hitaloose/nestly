import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';

@Entity({ name: 'card_bill' })
@Unique(['accountId', 'month'])
export class CardBillOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => AccountOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: AccountOrmEntity;

  @Column({ type: 'char', length: YEAR_MONTH_LENGTH })
  month: string;

  @Column({ name: 'closing_date', type: 'date', nullable: true })
  closingDate: string | null;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate: string | null;

  @Column({ name: 'pluggy_bill_id', type: 'varchar', nullable: true, unique: true })
  pluggyBillId: string | null;

  @Column({ name: 'total_cents', type: 'integer', nullable: true })
  totalCents: number | null;

  @Column({ name: 'paid_cents', type: 'integer', nullable: true })
  paidCents: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
