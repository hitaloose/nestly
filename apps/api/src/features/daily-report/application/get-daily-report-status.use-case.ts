import { Inject, Injectable } from '@nestjs/common';
import { REPORT_CHANNEL, ReportChannel } from './ports/report-channel';

export interface DailyReportStatus {
  configured: boolean;
  recipientCount: number;
}

@Injectable()
export class GetDailyReportStatusUseCase {
  constructor(@Inject(REPORT_CHANNEL) private readonly channel: ReportChannel) {}

  execute(): DailyReportStatus {
    const recipientCount = this.channel.recipientCount();
    return { configured: recipientCount > 0, recipientCount };
  }
}
