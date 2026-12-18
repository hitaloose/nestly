import { AccountKind } from '@nestly/shared';
import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

const ACCOUNT_KIND_LENGTH = 20;

@Entity({ name: 'account' })
export class AccountOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'pluggy_account_id', type: 'varchar', unique: true })
  pluggyAccountId: string;

  @Column({ type: 'varchar' })
  institution: string;

  @Column({ type: 'varchar', length: ACCOUNT_KIND_LENGTH })
  kind: AccountKind;

  @Column({ type: 'varchar' })
  name: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
