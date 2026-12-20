import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { InstallmentPlanOrmEntity } from './installment-plan.orm-entity';

@Entity({ name: 'installment_plan_transaction' })
export class InstallmentPlanTransactionOrmEntity {
  @PrimaryColumn({ name: 'transaction_id', type: 'uuid' })
  transactionId: string;

  @ManyToOne(() => TransactionOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'transaction_id' })
  transaction?: TransactionOrmEntity;

  @Index()
  @Column({ name: 'installment_plan_id', type: 'uuid' })
  installmentPlanId: string;

  @ManyToOne(() => InstallmentPlanOrmEntity, (plan) => plan.installments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'installment_plan_id' })
  plan?: InstallmentPlanOrmEntity;

  @Column({ name: 'installment_number', type: 'integer' })
  installmentNumber: number;
}
