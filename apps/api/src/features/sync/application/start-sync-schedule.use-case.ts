import { Inject, Injectable } from '@nestjs/common';
import { GetSyncScheduleUseCase } from './get-sync-schedule.use-case';
import { SYNC_JOB_SCHEDULER, SyncJobScheduler } from './ports/sync-job-scheduler';

@Injectable()
export class StartSyncScheduleUseCase {
  constructor(
    private readonly getSyncSchedule: GetSyncScheduleUseCase,
    @Inject(SYNC_JOB_SCHEDULER) private readonly jobScheduler: SyncJobScheduler,
  ) {}

  async execute(): Promise<void> {
    const { schedule } = await this.getSyncSchedule.execute();
    this.jobScheduler.schedule(schedule);
  }
}
