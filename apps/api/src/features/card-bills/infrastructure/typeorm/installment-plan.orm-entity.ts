import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { InstallmentPlanTransactionOrmEntity } from './installment-plan-transaction.orm-entity';

// The exact part of InstallmentPlan.includes: the purchase date when known, else the first month.
@Entity({ name: 'installment_plan' })
@Index(
  'UQ_installment_plan_purchase',
  ['accountId', 'merchantKey', 'totalInstallments', 'amountCents', 'purchasedOn'],
  { unique: true, where: '"purchased_on" IS NOT NULL' },
)
@Index(
  'UQ_installment_plan_first_month',
  ['accountId', 'merchantKey', 'totalInstallments', 'amountCents', 'firstMonth'],
  { unique: true, where: '"purchased_on" IS NULL' },
)
export class InstallmentPlanOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => AccountOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: AccountOrmEntity;

  @Column({ name: 'merchant_key', type: 'varchar' })
  merchantKey: string;

  @Column({ name: 'display_name', type: 'varchar' })
  displayName: string;

  @Column({ name: 'total_installments', type: 'integer' })
  totalInstallments: number;

  @Column({ name: 'amount_cents', type: 'integer' })
  amountCents: number;

  @Column({ name: 'first_month', type: 'char', length: YEAR_MONTH_LENGTH })
  firstMonth: string;

  @Column({ name: 'purchased_on', type: 'date', nullable: true })
  purchasedOn: string | null;

  @OneToMany(() => InstallmentPlanTransactionOrmEntity, (installment) => installment.plan)
  installments?: InstallmentPlanTransactionOrmEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
