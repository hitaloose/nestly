import { DailySchedule } from '../domain/daily-schedule';

export interface ScheduledSync {
  schedule: DailySchedule;
  nextRunAt: Date;
}
