import { DailySchedule } from '../../domain/daily-schedule';

export const SYNC_SCHEDULE_WRITER = Symbol('SyncScheduleWriter');

export interface SyncScheduleWriter {
  save(schedule: DailySchedule): Promise<void>;
}
