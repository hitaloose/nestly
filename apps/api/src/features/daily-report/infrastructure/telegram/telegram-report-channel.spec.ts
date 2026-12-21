import { Logger } from '@nestjs/common';
import { aDailyReport } from '../../testing/daily-report-builders';
import { RecordingTelegramSender } from '../../testing/recording-telegram-sender';
import { TelegramReportChannel } from './telegram-report-channel';

describe('TelegramReportChannel', () => {
  let sender: RecordingTelegramSender;
  let logError: jest.SpyInstance;

  beforeEach(() => {
    sender = new RecordingTelegramSender();
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('counts the configured chats', () => {
    expect(new TelegramReportChannel(['111', '222'], sender).recipientCount()).toBe(2);
  });

  it('has no recipient without a bot', () => {
    expect(new TelegramReportChannel(['111'], null).recipientCount()).toBe(0);
  });

  it('sends the formatted report to every chat', async () => {
    const channel = new TelegramReportChannel(['111', '222'], sender);

    const delivery = await channel.deliverReport(aDailyReport());

    expect(delivery).toEqual({ sentTo: 2, failedTo: 0 });
    expect(sender.sent.map(({ chatId }) => chatId)).toEqual(['111', '222']);
    expect(sender.sent[0]?.html).toContain('🛒 <b>1 compra nova</b>');
  });

  it('keeps sending to the other chats when one fails, and logs it', async () => {
    sender.failingChats.add('111');
    const channel = new TelegramReportChannel(['111', '222'], sender);

    const delivery = await channel.deliverReport(aDailyReport());

    expect(delivery).toEqual({ sentTo: 1, failedTo: 1 });
    expect(sender.sent.map(({ chatId }) => chatId)).toEqual(['222']);
    expect(logError).toHaveBeenCalledWith(expect.stringContaining('chat not found'));
  });

  it('sends the sync failure alert to every chat', async () => {
    const channel = new TelegramReportChannel(['111', '222'], sender);

    const delivery = await channel.deliverSyncFailure({ connections: [] });

    expect(delivery).toEqual({ sentTo: 2, failedTo: 0 });
    expect(sender.sent[1]?.html).toContain('Não consegui sincronizar hoje');
  });
});
