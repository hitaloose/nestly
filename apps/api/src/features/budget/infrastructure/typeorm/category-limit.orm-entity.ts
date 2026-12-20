import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { YEAR_MONTH_LENGTH } from '../../../../shared/infrastructure/database/year-month-column';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';

@Entity({ name: 'category_budget_limit' })
export class CategoryLimitOrmEntity {
  @PrimaryColumn({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @PrimaryColumn({ name: 'effective_from', type: 'char', length: YEAR_MONTH_LENGTH })
  effectiveFrom: string;

  @ManyToOne(() => CategoryOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category?: CategoryOrmEntity;

  /** null: the category has no limit from effective_from on. */
  @Column({ name: 'amount_cents', type: 'integer', nullable: true })
  amountCents: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
