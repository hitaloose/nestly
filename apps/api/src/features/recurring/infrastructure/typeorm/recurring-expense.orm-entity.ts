import { RECURRING_NAME_MAX_LENGTH, RecurringKind } from '@nestly/shared';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { RecurringValueVersionOrmEntity } from './recurring-value-version.orm-entity';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';

const KIND_LENGTH = 20;

@Entity({ name: 'recurring_expense' })
export class RecurringExpenseOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: RECURRING_NAME_MAX_LENGTH })
  name: string;

  @Column({ type: 'varchar', length: KIND_LENGTH })
  kind: RecurringKind;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => CategoryOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category?: CategoryOrmEntity;

  @Column({ name: 'due_day', type: 'smallint' })
  dueDay: number;

  @Column({ name: 'start_month', type: 'char', length: YEAR_MONTH_LENGTH })
  startMonth: string;

  @Column({ name: 'end_month', type: 'char', length: YEAR_MONTH_LENGTH, nullable: true })
  endMonth: string | null;

  @Column({ name: 'card_account_id', type: 'uuid', nullable: true })
  cardAccountId: string | null;

  @ManyToOne(() => AccountOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'card_account_id' })
  cardAccount?: AccountOrmEntity;

  /** As the bank names it; matched by its merchant key. */
  @Column({ name: 'charge_merchant_name', type: 'varchar', nullable: true })
  chargeMerchantName: string | null;

  @OneToMany(() => RecurringValueVersionOrmEntity, (version) => version.recurringExpense)
  valueVersions?: RecurringValueVersionOrmEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
