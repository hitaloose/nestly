import { Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { DailySchedule } from '../../domain/daily-schedule';
import { SyncAlreadyRunningError } from '../../domain/sync-errors';
import { CronSyncJobScheduler, DAILY_SYNC_JOB } from './cron-sync-job-scheduler';

describe('CronSyncJobScheduler', () => {
  let registry: SchedulerRegistry;
  let runSync: jest.Mock;
  let scheduler: CronSyncJobScheduler;

  beforeEach(() => {
    registry = new SchedulerRegistry();
    runSync = jest.fn().mockResolvedValue({ createdIds: [], updated: 0, syncedAt: new Date() });
    scheduler = new CronSyncJobScheduler(registry, { execute: runSync });
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    registry.getCronJobs().forEach((job) => job.stop());
    jest.restoreAllMocks();
  });

  it('registers a daily job at the given time in São Paulo', () => {
    scheduler.schedule(DailySchedule.create('07:30'));

    const job = registry.getCronJob(DAILY_SYNC_JOB);
    expect(job.cronTime.source).toBe('30 7 * * *');
    expect(job.cronTime.timeZone).toBe('America/Sao_Paulo');
    expect(job.isActive).toBe(true);
  });

  it('replaces the job when scheduled again', () => {
    scheduler.schedule(DailySchedule.create('07:30'));
    scheduler.schedule(DailySchedule.create('21:05'));

    expect(registry.getCronJobs().size).toBe(1);
    expect(registry.getCronJob(DAILY_SYNC_JOB).cronTime.source).toBe('5 21 * * *');
  });

  it('runs the sync on each tick', async () => {
    scheduler.schedule(DailySchedule.create('07:00'));

    await registry.getCronJob(DAILY_SYNC_JOB).fireOnTick();

    expect(runSync).toHaveBeenCalledTimes(1);
  });

  it('logs a failed sync instead of crashing the app', async () => {
    runSync.mockRejectedValue(new Error('Pluggy is down'));
    scheduler.schedule(DailySchedule.create('07:00'));

    await expect(registry.getCronJob(DAILY_SYNC_JOB).fireOnTick()).resolves.not.toThrow();
    expect(Logger.prototype.error).toHaveBeenCalled();
  });

  it('only warns when a manual sync is already running', async () => {
    runSync.mockRejectedValue(new SyncAlreadyRunningError());
    scheduler.schedule(DailySchedule.create('07:00'));

    await registry.getCronJob(DAILY_SYNC_JOB).fireOnTick();

    expect(Logger.prototype.warn).toHaveBeenCalled();
    expect(Logger.prototype.error).not.toHaveBeenCalled();
  });
});
