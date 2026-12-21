import { aDailyReport } from '../testing/daily-report-builders';
import { RecordingReportChannel } from '../testing/recording-report-channel';
import { SendDailyReportAfterSyncUseCase } from './send-daily-report-after-sync.use-case';
import { SendSyncFailureAlertUseCase } from './send-sync-failure-alert.use-case';

describe('scheduled report use cases', () => {
  let channel: RecordingReportChannel;

  beforeEach(() => {
    channel = new RecordingReportChannel();
  });

  describe('SendDailyReportAfterSyncUseCase', () => {
    let report = aDailyReport();
    let sendAfterSync: SendDailyReportAfterSyncUseCase;

    beforeEach(() => {
      report = aDailyReport();
      sendAfterSync = new SendDailyReportAfterSyncUseCase({ execute: async () => report }, channel);
    });

    it('delivers the report when the sync found new purchases', async () => {
      expect(await sendAfterSync.execute()).toEqual({ sentTo: 2, failedTo: 0 });
      expect(channel.reports).toEqual([report]);
    });

    it('sends nothing when the sync found no new purchase', async () => {
      report = aDailyReport({
        newPurchases: { ...report.newPurchases, count: 0, shown: [] },
      });

      expect(await sendAfterSync.execute()).toBeNull();
      expect(channel.reports).toEqual([]);
    });

    it('sends nothing when the channel is not configured', async () => {
      channel.setRecipientCount(0);

      expect(await sendAfterSync.execute()).toBeNull();
      expect(channel.reports).toEqual([]);
    });
  });

  describe('SendSyncFailureAlertUseCase', () => {
    const connections = [{ institution: 'Mercado Pago', status: 'needs_action' as const }];
    let sendFailureAlert: SendSyncFailureAlertUseCase;

    beforeEach(() => {
      sendFailureAlert = new SendSyncFailureAlertUseCase(
        { read: async () => connections },
        channel,
      );
    });

    it('warns about the failed sync with the connections that need a look', async () => {
      expect(await sendFailureAlert.execute()).toEqual({ sentTo: 2, failedTo: 0 });
      expect(channel.alerts).toEqual([{ connections }]);
    });

    it('sends nothing when the channel is not configured', async () => {
      channel.setRecipientCount(0);

      expect(await sendFailureAlert.execute()).toBeNull();
      expect(channel.alerts).toEqual([]);
    });
  });
});
