import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { DailySchedule } from '../domain/daily-schedule';
import { SYNC_JOB_SCHEDULER, SyncJobScheduler } from './ports/sync-job-scheduler';
import { SYNC_SCHEDULE_WRITER, SyncScheduleWriter } from './ports/sync-schedule.writer';
import { ScheduledSync } from './scheduled-sync';

@Injectable()
export class UpdateSyncScheduleUseCase {
  constructor(
    @Inject(SYNC_SCHEDULE_WRITER) private readonly writer: SyncScheduleWriter,
    @Inject(SYNC_JOB_SCHEDULER) private readonly jobScheduler: SyncJobScheduler,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(time: string): Promise<ScheduledSync> {
    const schedule = DailySchedule.create(time);
    await this.writer.save(schedule);
    this.jobScheduler.schedule(schedule);
    return { schedule, nextRunAt: schedule.nextRunAfter(this.clock.now()) };
  }
}
