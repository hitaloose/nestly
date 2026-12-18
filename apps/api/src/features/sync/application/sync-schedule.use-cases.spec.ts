import { FakeClock } from '../../../shared/testing/fake-clock';
import { InvalidDailyScheduleTimeError } from '../domain/sync-errors';
import { FakeSyncJobScheduler } from '../testing/fake-sync-job-scheduler';
import { InMemorySyncScheduleRepository } from '../testing/in-memory-sync-schedule.repository';
import { GetSyncScheduleUseCase } from './get-sync-schedule.use-case';
import { UpdateSyncScheduleUseCase } from './update-sync-schedule.use-case';

const NOON_IN_SAO_PAULO = new Date('2026-12-18T15:00:00.000Z');

describe('sync schedule use cases', () => {
  let repository: InMemorySyncScheduleRepository;
  let jobScheduler: FakeSyncJobScheduler;
  let getSchedule: GetSyncScheduleUseCase;
  let updateSchedule: UpdateSyncScheduleUseCase;

  beforeEach(() => {
    repository = new InMemorySyncScheduleRepository();
    jobScheduler = new FakeSyncJobScheduler();
    const clock = new FakeClock(NOON_IN_SAO_PAULO);
    getSchedule = new GetSyncScheduleUseCase(repository, clock);
    updateSchedule = new UpdateSyncScheduleUseCase(repository, jobScheduler, clock);
  });

  it('defaults to 07:00 tomorrow when nothing was saved', async () => {
    const result = await getSchedule.execute();

    expect(result.schedule.time).toBe('07:00');
    expect(result.nextRunAt.toISOString()).toBe('2026-12-19T10:00:00.000Z');
  });

  it('saves a new time, reschedules the job and answers the next run', async () => {
    const result = await updateSchedule.execute('21:30');

    expect(result.nextRunAt.toISOString()).toBe('2026-12-19T00:30:00.000Z');
    expect(jobScheduler.scheduled?.time).toBe('21:30');
    expect((await getSchedule.execute()).schedule.time).toBe('21:30');
  });

  it('rejects an invalid time without rescheduling', async () => {
    await expect(updateSchedule.execute('25:00')).rejects.toThrow(InvalidDailyScheduleTimeError);
    expect(jobScheduler.scheduled).toBeNull();
  });
});
