import { Column, Entity, PrimaryColumn } from 'typeorm';

const TIME_LENGTH = 'HH:mm'.length;

/** Single-row table: the app has one daily sync time. */
@Entity({ name: 'sync_schedule' })
export class SyncScheduleOrmEntity {
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'char', length: TIME_LENGTH })
  time: string;
}
