import { DomainError } from '../../../shared/domain/domain-error';

export class ReportChannelNotConfiguredError extends DomainError {
  constructor() {
    super('Set TELEGRAM_NESTLY_BOT_TOKEN and TELEGRAM_CHAT_IDS to send the daily report');
  }
}
