import { ReportChannelNotConfiguredError } from '../domain/daily-report-errors';
import { aDailyReport } from '../testing/daily-report-builders';
import { RecordingReportChannel } from '../testing/recording-report-channel';
import { GetDailyReportStatusUseCase } from './get-daily-report-status.use-case';
import { SendDailyReportUseCase } from './send-daily-report.use-case';

describe('daily report use cases', () => {
  let channel: RecordingReportChannel;

  beforeEach(() => {
    channel = new RecordingReportChannel();
  });

  describe('SendDailyReportUseCase', () => {
    const report = aDailyReport();
    let sendDailyReport: SendDailyReportUseCase;

    beforeEach(() => {
      sendDailyReport = new SendDailyReportUseCase({ execute: async () => report }, channel);
    });

    it('delivers the report to every recipient', async () => {
      expect(await sendDailyReport.execute()).toEqual({ sentTo: 2, failedTo: 0 });
      expect(channel.reports).toEqual([report]);
    });

    it('refuses to send when the channel is not configured', async () => {
      channel.setRecipientCount(0);

      await expect(sendDailyReport.execute()).rejects.toThrow(ReportChannelNotConfiguredError);
      expect(channel.reports).toEqual([]);
    });
  });

  describe('GetDailyReportStatusUseCase', () => {
    it('tells how many recipients get the report', () => {
      expect(new GetDailyReportStatusUseCase(channel).execute()).toEqual({
        configured: true,
        recipientCount: 2,
      });
    });

    it('tells when the channel is not configured', () => {
      channel.setRecipientCount(0);

      expect(new GetDailyReportStatusUseCase(channel).execute()).toEqual({
        configured: false,
        recipientCount: 0,
      });
    });
  });
});
