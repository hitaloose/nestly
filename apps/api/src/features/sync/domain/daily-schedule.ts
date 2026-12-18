import { TZDate } from '@date-fns/tz';
import { APP_TIME_ZONE } from '@nestly/shared';
import { addDays } from 'date-fns';
import { InvalidDailyScheduleTimeError } from './sync-errors';

export const DEFAULT_SYNC_TIME = '07:00';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export class DailySchedule {
  private constructor(
    readonly time: string,
    readonly hour: number,
    readonly minute: number,
  ) {}

  static create(time: string): DailySchedule {
    const match = TIME_PATTERN.exec(time);
    if (!match) {
      throw new InvalidDailyScheduleTimeError(time);
    }
    return new DailySchedule(time, Number(match[1]), Number(match[2]));
  }

  nextRunAfter(now: Date): Date {
    const today = this.runOnSameLocalDayAs(now);
    return today.getTime() > now.getTime() ? new Date(today) : new Date(addDays(today, 1));
  }

  private runOnSameLocalDayAs(instant: Date): TZDate {
    const local = new TZDate(instant, APP_TIME_ZONE);
    return new TZDate(
      local.getFullYear(),
      local.getMonth(),
      local.getDate(),
      this.hour,
      this.minute,
      APP_TIME_ZONE,
    );
  }
}
