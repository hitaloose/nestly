import { Inject, Injectable, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { APP_TIME_ZONE } from '@nestly/shared';
import { CronJob } from 'cron';
import {
  SCHEDULED_SYNC_LISTENER,
  ScheduledSyncListener,
} from '../../application/ports/scheduled-sync-listener';
import { SyncJobScheduler } from '../../application/ports/sync-job-scheduler';
import { SyncConnectionsUseCase } from '../../application/sync-connections.use-case';
import { DailySchedule } from '../../domain/daily-schedule';
import { SyncAlreadyRunningError } from '../../domain/sync-errors';

export const DAILY_SYNC_JOB = 'daily-sync';

type SyncRunner = Pick<SyncConnectionsUseCase, 'execute'>;

@Injectable()
export class CronSyncJobScheduler implements SyncJobScheduler {
  private readonly logger = new Logger(CronSyncJobScheduler.name);

  constructor(
    private readonly registry: SchedulerRegistry,
    @Inject(SyncConnectionsUseCase) private readonly syncConnections: SyncRunner,
    @Inject(SCHEDULED_SYNC_LISTENER) private readonly listener: ScheduledSyncListener,
  ) {}

  schedule(schedule: DailySchedule): void {
    this.removeCurrentJob();
    const job = CronJob.from({
      cronTime: toCronExpression(schedule),
      onTick: () => this.runSafely(),
      timeZone: APP_TIME_ZONE,
      waitForCompletion: true,
    });
    this.registry.addCronJob(DAILY_SYNC_JOB, job);
    job.start();
  }

  // A failing tick must never take the app down; the next day's run tries again.
  private async runSafely(): Promise<void> {
    try {
      const result = await this.syncConnections.execute();
      this.logger.log(`Daily sync: ${result.createdIds.length} new, ${result.updated} updated`);
      this.listener.onScheduledSyncSucceeded();
    } catch (error) {
      this.handleFailure(error);
    }
  }

  private handleFailure(error: unknown): void {
    if (error instanceof SyncAlreadyRunningError) {
      this.logger.warn('Daily sync skipped: a manual sync is running');
      return;
    }
    this.logger.error('Daily sync failed', error instanceof Error ? error.stack : String(error));
    this.listener.onScheduledSyncFailed();
  }

  private removeCurrentJob(): void {
    if (this.registry.doesExist('cron', DAILY_SYNC_JOB)) {
      this.registry.deleteCronJob(DAILY_SYNC_JOB);
    }
  }
}

function toCronExpression(schedule: DailySchedule): string {
  return `${schedule.minute} ${schedule.hour} * * *`;
}
