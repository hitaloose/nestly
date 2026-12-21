import { Inject, Injectable } from '@nestjs/common';
import { ReportChannelNotConfiguredError } from '../domain/daily-report-errors';
import { BuildDailyReportUseCase } from './build-daily-report.use-case';
import { REPORT_CHANNEL, ReportChannel, ReportDelivery } from './ports/report-channel';

type ReportBuilder = Pick<BuildDailyReportUseCase, 'execute'>;

@Injectable()
export class SendDailyReportUseCase {
  constructor(
    @Inject(BuildDailyReportUseCase) private readonly buildDailyReport: ReportBuilder,
    @Inject(REPORT_CHANNEL) private readonly channel: ReportChannel,
  ) {}

  async execute(): Promise<ReportDelivery> {
    if (this.channel.recipientCount() === 0) {
      throw new ReportChannelNotConfiguredError();
    }
    return this.channel.deliverReport(await this.buildDailyReport.execute());
  }
}
