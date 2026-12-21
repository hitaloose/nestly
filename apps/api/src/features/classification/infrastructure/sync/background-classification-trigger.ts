import { Injectable, Logger } from '@nestjs/common';
import { SyncCompletedListener } from '../../../sync/application/ports/sync-completed-listener';
import { ClassificationRunResult } from '../../application/classification-run-result';
import { ClassifyPendingTransactionsUseCase } from '../../application/classify-pending-transactions.use-case';
import { ClassificationAlreadyRunningError } from '../../domain/classification-errors';

/** Classifies the new transactions after each sync, in the background so the sync answers at once. */
@Injectable()
export class BackgroundClassificationTrigger implements SyncCompletedListener {
  private readonly logger = new Logger(BackgroundClassificationTrigger.name);
  private running: Promise<void> = Promise.resolve();

  constructor(private readonly classifyPending: ClassifyPendingTransactionsUseCase) {}

  onSyncCompleted(): void {
    this.running = this.classifyPending.execute().then(
      (result) => this.logResult(result),
      (error: unknown) => this.logFailure(error),
    );
  }

  /** Resolves when the last triggered classification has finished, so the daily report can wait. */
  whenIdle(): Promise<void> {
    return this.running;
  }

  private logResult({ classified, needsReview, failed }: ClassificationRunResult): void {
    this.logger.log(
      `Classified ${classified}, ${needsReview} need review, ${failed} failed after the sync`,
    );
  }

  // Another run is already classifying the same pending transactions, so there is nothing to do.
  private logFailure(error: unknown): void {
    if (error instanceof ClassificationAlreadyRunningError) {
      return;
    }
    this.logger.error(`Classification after the sync failed: ${String(error)}`);
  }
}
