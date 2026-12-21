import { Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { DailySchedule } from '../../domain/daily-schedule';
import { SyncAlreadyRunningError } from '../../domain/sync-errors';
import { RecordingScheduledSyncListener } from '../../testing/recording-scheduled-sync-listener';
import { CronSyncJobScheduler, DAILY_SYNC_JOB } from './cron-sync-job-scheduler';

describe('CronSyncJobScheduler', () => {
  let registry: SchedulerRegistry;
  let runSync: jest.Mock;
  let scheduler: CronSyncJobScheduler;
  let listener: RecordingScheduledSyncListener;

  beforeEach(() => {
    registry = new SchedulerRegistry();
    runSync = jest.fn().mockResolvedValue({ createdIds: [], updated: 0, syncedAt: new Date() });
    listener = new RecordingScheduledSyncListener();
    scheduler = new CronSyncJobScheduler(registry, { execute: runSync }, listener);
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

  it('waits for each daily sync to end before the tick is over', () => {
    scheduler.schedule(DailySchedule.create('07:30'));

    expect(registry.getCronJob(DAILY_SYNC_JOB).waitForCompletion).toBe(true);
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

  it('tells the listener the sync succeeded', async () => {
    scheduler.schedule(DailySchedule.create('07:00'));

    await registry.getCronJob(DAILY_SYNC_JOB).fireOnTick();

    expect(listener.successes).toBe(1);
    expect(listener.failures).toBe(0);
  });

  it('tells the listener a failed sync', async () => {
    runSync.mockRejectedValue(new Error('Pluggy is down'));
    scheduler.schedule(DailySchedule.create('07:00'));

    await registry.getCronJob(DAILY_SYNC_JOB).fireOnTick();

    expect(listener.failures).toBe(1);
    expect(listener.successes).toBe(0);
  });

  it('tells the listener nothing when a manual sync was already running', async () => {
    runSync.mockRejectedValue(new SyncAlreadyRunningError());
    scheduler.schedule(DailySchedule.create('07:00'));

    await registry.getCronJob(DAILY_SYNC_JOB).fireOnTick();

    expect(listener.failures).toBe(0);
    expect(listener.successes).toBe(0);
  });
});
