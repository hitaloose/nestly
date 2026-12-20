import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';

@Entity({ name: 'recurring_value_version' })
export class RecurringValueVersionOrmEntity {
  @PrimaryColumn({ name: 'recurring_expense_id', type: 'uuid' })
  recurringExpenseId: string;

  @PrimaryColumn({ name: 'effective_from', type: 'char', length: YEAR_MONTH_LENGTH })
  effectiveFrom: string;

  @ManyToOne(() => RecurringExpenseOrmEntity, (expense) => expense.valueVersions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'recurring_expense_id' })
  recurringExpense?: RecurringExpenseOrmEntity;

  @Column({ name: 'amount_cents', type: 'integer' })
  amountCents: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
