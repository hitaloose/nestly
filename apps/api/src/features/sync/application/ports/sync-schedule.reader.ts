import { DailySchedule } from '../../domain/daily-schedule';

export const SYNC_SCHEDULE_READER = Symbol('SyncScheduleReader');

export interface SyncScheduleReader {
  find(): Promise<DailySchedule | null>;
}
