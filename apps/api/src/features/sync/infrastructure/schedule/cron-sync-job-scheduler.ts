import { Inject, Injectable, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { APP_TIME_ZONE } from '@nestly/shared';
import { CronJob } from 'cron';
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
  ) {}

  schedule(schedule: DailySchedule): void {
    this.removeCurrentJob();
    const job = CronJob.from({
      cronTime: toCronExpression(schedule),
      onTick: () => runSafely(this.syncConnections, this.logger),
      timeZone: APP_TIME_ZONE,
    });
    this.registry.addCronJob(DAILY_SYNC_JOB, job);
    job.start();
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

// A failing tick must never take the app down; the next day's run tries again.
async function runSafely(sync: SyncRunner, logger: Logger): Promise<void> {
  try {
    const result = await sync.execute();
    logger.log(`Daily sync: ${result.createdIds.length} new, ${result.updated} updated`);
  } catch (error) {
    if (error instanceof SyncAlreadyRunningError) {
      logger.warn('Daily sync skipped: a manual sync is running');
      return;
    }
    logger.error('Daily sync failed', error instanceof Error ? error.stack : String(error));
  }
}
