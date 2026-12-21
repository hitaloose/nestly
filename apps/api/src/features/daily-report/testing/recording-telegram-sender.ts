import { TelegramMessageSender } from '../infrastructure/telegram/telegram-bot-api';

/** Stands in for the Bot API, so no test ever reaches Telegram. */
export class RecordingTelegramSender implements TelegramMessageSender {
  readonly sent: { chatId: string; html: string }[] = [];
  readonly failingChats = new Set<string>();

  async sendMessage(chatId: string, html: string): Promise<void> {
    if (this.failingChats.has(chatId)) {
      throw new Error('Bad Request: chat not found');
    }
    this.sent.push({ chatId, html });
  }
}
