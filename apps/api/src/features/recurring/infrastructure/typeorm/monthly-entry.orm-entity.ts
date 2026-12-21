import { MonthlyEntryStatus } from '@nestly/shared';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';

const STATUS_LENGTH = 20;

@Entity({ name: 'monthly_entry' })
@Unique(['recurringExpenseId', 'month'])
export class MonthlyEntryOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'recurring_expense_id', type: 'uuid' })
  recurringExpenseId: string;

  @ManyToOne(() => RecurringExpenseOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'recurring_expense_id' })
  recurringExpense?: RecurringExpenseOrmEntity;

  @Index()
  @Column({ type: 'char', length: YEAR_MONTH_LENGTH })
  month: string;

  @Column({ name: 'expected_cents', type: 'integer' })
  expectedCents: number;

  @Column({ name: 'actual_cents', type: 'integer', nullable: true })
  actualCents: number | null;

  @Column({ type: 'varchar', length: STATUS_LENGTH })
  status: MonthlyEntryStatus;

  // Unique: a purchase pays at most one bill.
  @Column({ name: 'paid_by_transaction_id', type: 'uuid', nullable: true, unique: true })
  paidByTransactionId: string | null;

  @ManyToOne(() => TransactionOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'paid_by_transaction_id' })
  paidByTransaction?: TransactionOrmEntity;

  @Column({ name: 'auto_link_blocked', type: 'boolean', default: false })
  autoLinkBlocked: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
