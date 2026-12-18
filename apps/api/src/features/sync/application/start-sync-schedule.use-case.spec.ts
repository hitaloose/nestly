import { FakeClock } from '../../../shared/testing/fake-clock';
import { DailySchedule } from '../domain/daily-schedule';
import { FakeSyncJobScheduler } from '../testing/fake-sync-job-scheduler';
import { InMemorySyncScheduleRepository } from '../testing/in-memory-sync-schedule.repository';
import { GetSyncScheduleUseCase } from './get-sync-schedule.use-case';
import { StartSyncScheduleUseCase } from './start-sync-schedule.use-case';

describe('StartSyncScheduleUseCase', () => {
  let repository: InMemorySyncScheduleRepository;
  let jobScheduler: FakeSyncJobScheduler;
  let startSchedule: StartSyncScheduleUseCase;

  beforeEach(() => {
    repository = new InMemorySyncScheduleRepository();
    jobScheduler = new FakeSyncJobScheduler();
    startSchedule = new StartSyncScheduleUseCase(
      new GetSyncScheduleUseCase(repository, new FakeClock(new Date('2026-12-18T15:00:00Z'))),
      jobScheduler,
    );
  });

  it('schedules the default 07:00 when nothing was saved', async () => {
    await startSchedule.execute();

    expect(jobScheduler.scheduled?.time).toBe('07:00');
  });

  it('schedules the saved time', async () => {
    await repository.save(DailySchedule.create('06:15'));

    await startSchedule.execute();

    expect(jobScheduler.scheduled?.time).toBe('06:15');
  });
});
