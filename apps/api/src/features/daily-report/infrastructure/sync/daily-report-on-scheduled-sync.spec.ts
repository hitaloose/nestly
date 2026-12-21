import { Logger } from '@nestjs/common';
import { DailyReportOnScheduledSync } from './daily-report-on-scheduled-sync';

const DELIVERY = { sentTo: 2, failedTo: 0 };

describe('DailyReportOnScheduledSync', () => {
  let steps: string[];
  let releaseClassification: () => void;
  let sendAfterSync: jest.Mock;
  let sendFailureAlert: jest.Mock;
  let listener: DailyReportOnScheduledSync;
  let logError: jest.SpyInstance;

  beforeEach(() => {
    steps = [];
    const classification = new Promise<void>((resolve) => (releaseClassification = resolve));
    sendAfterSync = jest.fn(async () => {
      steps.push('report sent');
      return DELIVERY;
    });
    sendFailureAlert = jest.fn(async () => DELIVERY);
    listener = new DailyReportOnScheduledSync(
      {
        whenIdle: () =>
          classification.then(() => {
            steps.push('classified');
          }),
      },
      { execute: sendAfterSync },
      { execute: sendFailureAlert },
    );
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends the report once the classification after the sync is done', async () => {
    listener.onScheduledSyncSucceeded();
    await Promise.resolve();
    expect(sendAfterSync).not.toHaveBeenCalled();

    releaseClassification();
    await listener.whenIdle();

    expect(steps).toEqual(['classified', 'report sent']);
  });

  it('sends the failure alert when the sync failed', async () => {
    listener.onScheduledSyncFailed();
    await listener.whenIdle();

    expect(sendFailureAlert).toHaveBeenCalledTimes(1);
    expect(sendAfterSync).not.toHaveBeenCalled();
  });

  it('only logs a report that could not be sent', async () => {
    sendAfterSync.mockRejectedValue(new Error('Database is down'));
    releaseClassification();

    listener.onScheduledSyncSucceeded();
    await listener.whenIdle();

    expect(logError).toHaveBeenCalledWith(expect.stringContaining('Database is down'));
  });

  it('only logs an alert that could not be sent', async () => {
    sendFailureAlert.mockRejectedValue(new Error('Database is down'));

    listener.onScheduledSyncFailed();
    await listener.whenIdle();

    expect(logError).toHaveBeenCalledWith(expect.stringContaining('Database is down'));
  });
});
