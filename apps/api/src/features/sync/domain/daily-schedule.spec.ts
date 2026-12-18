import { DailySchedule, DEFAULT_SYNC_TIME } from './daily-schedule';
import { InvalidDailyScheduleTimeError } from './sync-errors';

describe('DailySchedule', () => {
  it('defaults to 07:00', () => {
    expect(DailySchedule.create(DEFAULT_SYNC_TIME).time).toBe('07:00');
  });

  it.each(['7:00', '24:00', '07:60', '0700', ''])('rejects "%s"', (time) => {
    expect(() => DailySchedule.create(time)).toThrow(InvalidDailyScheduleTimeError);
  });

  it('runs later today when the time has not passed in São Paulo', () => {
    const schedule = DailySchedule.create('07:00');
    const fiveInTheMorning = new Date('2026-12-18T08:00:00Z');

    expect(schedule.nextRunAfter(fiveInTheMorning).toISOString()).toBe('2026-12-18T10:00:00.000Z');
  });

  it('runs tomorrow when the time already passed in São Paulo', () => {
    const schedule = DailySchedule.create('07:00');
    const noon = new Date('2026-12-18T15:00:00Z');

    expect(schedule.nextRunAfter(noon).toISOString()).toBe('2026-12-19T10:00:00.000Z');
  });

  it('runs tomorrow when it is exactly the scheduled time', () => {
    const schedule = DailySchedule.create('07:00');

    expect(schedule.nextRunAfter(new Date('2026-12-18T10:00:00Z')).toISOString()).toBe(
      '2026-12-19T10:00:00.000Z',
    );
  });

  it('uses the São Paulo date late at night, when UTC is already the next day', () => {
    const schedule = DailySchedule.create('23:30');
    const elevenAtNightInSaoPaulo = new Date('2026-12-19T02:00:00Z');

    expect(schedule.nextRunAfter(elevenAtNightInSaoPaulo).toISOString()).toBe(
      '2026-12-19T02:30:00.000Z',
    );
  });

  it('tells hour and minute for the cron expression', () => {
    const schedule = DailySchedule.create('21:05');

    expect(schedule.hour).toBe(21);
    expect(schedule.minute).toBe(5);
  });
});
