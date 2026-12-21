import { Inject, Injectable } from '@nestjs/common';
import { BuildDailyReportUseCase } from './build-daily-report.use-case';
import { REPORT_CHANNEL, ReportChannel, ReportDelivery } from './ports/report-channel';

type ReportBuilder = Pick<BuildDailyReportUseCase, 'execute'>;

/**
 * The report the daily sync sends by itself: only when the sync found new purchases, and
 * silently nothing when the channel is not configured. Null when nothing was sent.
 */
@Injectable()
export class SendDailyReportAfterSyncUseCase {
  constructor(
    @Inject(BuildDailyReportUseCase) private readonly buildDailyReport: ReportBuilder,
    @Inject(REPORT_CHANNEL) private readonly channel: ReportChannel,
  ) {}

  async execute(): Promise<ReportDelivery | null> {
    if (this.channel.recipientCount() === 0) {
      return null;
    }
    const report = await this.buildDailyReport.execute();
    if (report.newPurchases.count === 0) {
      return null;
    }
    return this.channel.deliverReport(report);
  }
}
