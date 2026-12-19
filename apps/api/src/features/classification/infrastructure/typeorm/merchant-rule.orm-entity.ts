import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';

@Entity({ name: 'merchant_rule' })
export class MerchantRuleOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'merchant_key', type: 'varchar', unique: true })
  merchantKey: string;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => CategoryOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category?: CategoryOrmEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
