import { ClassificationStatus } from '@nestly/shared';
import type { BankDetails } from '../../domain/bank-details';
import type { SpendingChoice } from '../../domain/transaction';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { PluggyTransactionStatus } from '../../domain/transaction';
import { AccountOrmEntity } from './account.orm-entity';

const STATUS_LENGTH = 20;
const SPENDING_CHOICE_LENGTH = 30;

@Entity({ name: 'transaction' })
export class TransactionOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'pluggy_transaction_id', type: 'varchar', unique: true })
  pluggyTransactionId: string;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => AccountOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: AccountOrmEntity;

  @Column({ type: 'varchar' })
  description: string;

  @Column({ name: 'merchant_name', type: 'varchar', nullable: true })
  merchantName: string | null;

  @Index()
  @Column({ name: 'merchant_key', type: 'varchar' })
  merchantKey: string;

  @Column({ name: 'amount_cents', type: 'integer' })
  amountCents: number;

  @Index()
  @Column({ name: 'occurred_on', type: 'date' })
  occurredOn: string;

  @Column({ name: 'installment_number', type: 'integer', nullable: true })
  installmentNumber: number | null;

  @Column({ name: 'total_installments', type: 'integer', nullable: true })
  totalInstallments: number | null;

  @Column({ name: 'installment_purchased_on', type: 'date', nullable: true })
  installmentPurchasedOn: string | null;

  @Column({ name: 'pluggy_status', type: 'varchar', length: STATUS_LENGTH })
  pluggyStatus: PluggyTransactionStatus;

  // Only shown, never searched, so its fields need no columns of their own.
  @Column({ name: 'bank_details', type: 'jsonb', nullable: true })
  bankDetails: BankDetails | null;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId: string | null;

  @ManyToOne(() => CategoryOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category?: CategoryOrmEntity;

  @Column({ name: 'classification_status', type: 'varchar', length: STATUS_LENGTH })
  classificationStatus: ClassificationStatus;

  @Column({ type: 'varchar', length: SPENDING_CHOICE_LENGTH, default: 'counted' })
  spending: SpendingChoice;

  @Column({ name: 'suggested_category_ids', type: 'uuid', array: true, default: () => "'{}'" })
  suggestedCategoryIds: string[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
