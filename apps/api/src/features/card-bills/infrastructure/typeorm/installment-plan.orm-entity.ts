import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { InstallmentPlanTransactionOrmEntity } from './installment-plan-transaction.orm-entity';

@Entity({ name: 'installment_plan' })
@Unique(['accountId', 'merchantKey', 'totalInstallments', 'amountCents', 'firstMonth'])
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

  @OneToMany(() => InstallmentPlanTransactionOrmEntity, (installment) => installment.plan)
  installments?: InstallmentPlanTransactionOrmEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
