import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { DailySchedule, DEFAULT_SYNC_TIME } from '../domain/daily-schedule';
import { SYNC_SCHEDULE_READER, SyncScheduleReader } from './ports/sync-schedule.reader';
import { ScheduledSync } from './scheduled-sync';

@Injectable()
export class GetSyncScheduleUseCase {
  constructor(
    @Inject(SYNC_SCHEDULE_READER) private readonly reader: SyncScheduleReader,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(): Promise<ScheduledSync> {
    const schedule = (await this.reader.find()) ?? DailySchedule.create(DEFAULT_SYNC_TIME);
    return { schedule, nextRunAt: schedule.nextRunAfter(this.clock.now()) };
  }
}
