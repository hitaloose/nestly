import { CATEGORY_NAME_MAX_LENGTH } from '@nestly/shared';
import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

const HEX_COLOR_LENGTH = 7;

@Entity({ name: 'category' })
export class CategoryOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: CATEGORY_NAME_MAX_LENGTH })
  name: string;

  @Column({
    name: 'normalized_name',
    type: 'varchar',
    length: CATEGORY_NAME_MAX_LENGTH,
    unique: true,
  })
  normalizedName: string;

  @Column({ type: 'char', length: HEX_COLOR_LENGTH })
  color: string;

  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true })
  archivedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
