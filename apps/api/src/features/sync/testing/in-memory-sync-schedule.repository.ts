import { DailySchedule } from '../domain/daily-schedule';
import { SyncScheduleReader } from '../application/ports/sync-schedule.reader';
import { SyncScheduleWriter } from '../application/ports/sync-schedule.writer';

export class InMemorySyncScheduleRepository implements SyncScheduleReader, SyncScheduleWriter {
  private time: string | null = null;

  async find(): Promise<DailySchedule | null> {
    return this.time ? DailySchedule.create(this.time) : null;
  }

  async save(schedule: DailySchedule): Promise<void> {
    this.time = schedule.time;
  }
}
