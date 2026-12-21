import { Logger } from '@nestjs/common';
import { ReportChannel, ReportDelivery } from '../../application/ports/report-channel';
import { DailyReport, SyncFailureAlert } from '../../domain/daily-report';
import { TelegramMessageSender } from './telegram-bot-api';
import { formatTelegramReport } from './telegram-report-formatter';
import { formatTelegramSyncFailure } from './telegram-sync-failure-formatter';

/** Sends the report to each configured chat; a sender is null when no bot token is set. */
export class TelegramReportChannel implements ReportChannel {
  private readonly logger = new Logger(TelegramReportChannel.name);

  constructor(
    private readonly chatIds: readonly string[],
    private readonly sender: TelegramMessageSender | null,
  ) {}

  recipientCount(): number {
    return this.sender ? this.chatIds.length : 0;
  }

  deliverReport(report: DailyReport): Promise<ReportDelivery> {
    return this.deliver(formatTelegramReport(report));
  }

  deliverSyncFailure(alert: SyncFailureAlert): Promise<ReportDelivery> {
    return this.deliver([formatTelegramSyncFailure(alert)]);
  }

  private async deliver(messages: readonly string[]): Promise<ReportDelivery> {
    if (!this.sender) {
      return { sentTo: 0, failedTo: 0 };
    }
    let sentTo = 0;
    for (const chatId of this.chatIds) {
      if (await this.sendToChat(this.sender, chatId, messages)) {
        sentTo += 1;
      }
    }
    return { sentTo, failedTo: this.chatIds.length - sentTo };
  }

  private async sendToChat(
    sender: TelegramMessageSender,
    chatId: string,
    messages: readonly string[],
  ): Promise<boolean> {
    try {
      for (const message of messages) {
        await sender.sendMessage(chatId, message);
      }
      return true;
    } catch (error) {
      this.logger.error(`Telegram message not sent to chat ${chatId}: ${String(error)}`);
      return false;
    }
  }
}
