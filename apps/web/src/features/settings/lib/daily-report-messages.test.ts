import { ApiError } from '../../../shared/lib/http-client';
import {
  dailyReportErrorMessage,
  describeDailyReportDelivery,
  describeDailyReportStatus,
} from './daily-report-messages';

describe('describeDailyReportStatus', () => {
  it('tells when the report goes out and to how many chats', () => {
    expect(describeDailyReportStatus({ configured: true, chatCount: 2 })).toBe(
      'Depois da busca diária, quando há compras novas · 2 chats',
    );
    expect(describeDailyReportStatus({ configured: true, chatCount: 1 })).toBe(
      'Depois da busca diária, quando há compras novas · 1 chat',
    );
  });

  it('tells when the bot is not configured', () => {
    expect(describeDailyReportStatus({ configured: false, chatCount: 0 })).toBe(
      'Defina TELEGRAM_NESTLY_BOT_TOKEN e TELEGRAM_CHAT_IDS para enviar',
    );
  });
});

describe('describeDailyReportDelivery', () => {
  it('tells how many chats got the report', () => {
    expect(describeDailyReportDelivery({ sentTo: 2, failedTo: 0 })).toBe('Enviado para 2 chats');
    expect(describeDailyReportDelivery({ sentTo: 1, failedTo: 0 })).toBe('Enviado para 1 chat');
  });

  it('tells when some chats did not get it', () => {
    expect(describeDailyReportDelivery({ sentTo: 1, failedTo: 1 })).toBe(
      'Enviado para 1 de 2 chats',
    );
  });

  it('tells when no chat got it', () => {
    expect(describeDailyReportDelivery({ sentTo: 0, failedTo: 2 })).toBe(
      'O Telegram recusou o envio para os 2 chats',
    );
  });
});

describe('dailyReportErrorMessage', () => {
  it('explains a bot that is not configured', () => {
    const error = new ApiError(
      422,
      'ReportChannelNotConfiguredError',
      'Set TELEGRAM_NESTLY_BOT_TOKEN',
    );

    expect(dailyReportErrorMessage(error)).toBe('O Telegram não está configurado.');
  });

  it('asks to try again otherwise', () => {
    expect(dailyReportErrorMessage(new Error('Network down'))).toBe(
      'Não foi possível enviar agora. Tente de novo.',
    );
  });
});
