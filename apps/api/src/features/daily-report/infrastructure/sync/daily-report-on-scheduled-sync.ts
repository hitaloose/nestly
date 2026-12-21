import { Inject, Injectable, Logger } from '@nestjs/common';
import { BackgroundClassificationTrigger } from '../../../classification/infrastructure/sync/background-classification-trigger';
import { ScheduledSyncListener } from '../../../sync/application/ports/scheduled-sync-listener';
import { ReportDelivery } from '../../application/ports/report-channel';
import { SendDailyReportAfterSyncUseCase } from '../../application/send-daily-report-after-sync.use-case';
import { SendSyncFailureAlertUseCase } from '../../application/send-sync-failure-alert.use-case';

type ClassificationInProgress = Pick<BackgroundClassificationTrigger, 'whenIdle'>;
type Sender = { execute(): Promise<ReportDelivery | null> };

/**
 * Sends the daily report after the cron's sync, in the background so the tick ends at once. It
 * waits for the classification the sync started, so the new purchases go with their category.
 */
@Injectable()
export class DailyReportOnScheduledSync implements ScheduledSyncListener {
  private readonly logger = new Logger(DailyReportOnScheduledSync.name);
  private running: Promise<void> = Promise.resolve();

  constructor(
    @Inject(BackgroundClassificationTrigger)
    private readonly classification: ClassificationInProgress,
    @Inject(SendDailyReportAfterSyncUseCase) private readonly sendAfterSync: Sender,
    @Inject(SendSyncFailureAlertUseCase) private readonly sendFailureAlert: Sender,
  ) {}

  onScheduledSyncSucceeded(): void {
    this.running = this.classification
      .whenIdle()
      .then(() => this.sendSafely(this.sendAfterSync, 'Daily report'));
  }

  onScheduledSyncFailed(): void {
    this.running = this.sendSafely(this.sendFailureAlert, 'Sync failure alert');
  }

  /** Resolves when the last message triggered has been sent or has failed; used by tests. */
  whenIdle(): Promise<void> {
    return this.running;
  }

  private async sendSafely(sender: Sender, message: string): Promise<void> {
    try {
      const delivery = await sender.execute();
      if (delivery) {
        this.logger.log(`${message} sent to ${delivery.sentTo}, failed for ${delivery.failedTo}`);
      }
    } catch (error) {
      this.logger.error(`${message} not sent: ${String(error)}`);
    }
  }
}
