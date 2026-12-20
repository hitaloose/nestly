import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { CardBillOrmEntity } from './card-bill.orm-entity';

@Entity({ name: 'card_bill_transaction' })
export class BillAssignmentOrmEntity {
  @PrimaryColumn({ name: 'transaction_id', type: 'uuid' })
  transactionId: string;

  @ManyToOne(() => TransactionOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'transaction_id' })
  transaction?: TransactionOrmEntity;

  @Index()
  @Column({ name: 'card_bill_id', type: 'uuid' })
  cardBillId: string;

  @ManyToOne(() => CardBillOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'card_bill_id' })
  cardBill?: CardBillOrmEntity;
}
