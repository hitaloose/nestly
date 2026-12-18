import { DailySchedule } from '../../domain/daily-schedule';

export const SYNC_JOB_SCHEDULER = Symbol('SyncJobScheduler');

/** Runs the daily sync; scheduling again replaces the previous time. */
export interface SyncJobScheduler {
  schedule(schedule: DailySchedule): void;
}
