import { DailySchedule } from '../domain/daily-schedule';
import { SyncScheduleReader } from '../application/ports/sync-schedule.reader';
import { SyncScheduleWriter } from '../application/ports/sync-schedule.writer';

export type SyncScheduleRepository = SyncScheduleReader & SyncScheduleWriter;

export function describeSyncScheduleRepositoryContract(
  createRepository: () => Promise<SyncScheduleRepository>,
): void {
  let repository: SyncScheduleRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('has no schedule before one is saved', async () => {
    expect(await repository.find()).toBeNull();
  });

  it('keeps only the last saved schedule', async () => {
    await repository.save(DailySchedule.create('07:00'));
    await repository.save(DailySchedule.create('21:30'));

    expect((await repository.find())?.time).toBe('21:30');
  });
}
