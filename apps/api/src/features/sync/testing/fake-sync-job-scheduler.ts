import { SyncJobScheduler } from '../application/ports/sync-job-scheduler';
import { DailySchedule } from '../domain/daily-schedule';

export class FakeSyncJobScheduler implements SyncJobScheduler {
  scheduled: DailySchedule | null = null;

  schedule(schedule: DailySchedule): void {
    this.scheduled = schedule;
  }
}
