const API_URL = 'https://api.telegram.org';

export type FetchFunction = (url: string, init: RequestInit) => Promise<Response>;

/** null when no bot token is set; tests replace it so they never reach Telegram. */
export const TELEGRAM_MESSAGE_SENDER = Symbol('TelegramMessageSender');

export interface TelegramMessageSender {
  sendMessage(chatId: string, html: string): Promise<void>;
}

/** The message never carries the URL, since the URL carries the bot token. */
export class TelegramRequestError extends Error {
  constructor(detail: string) {
    super(`Telegram refused the message: ${detail}`);
    this.name = TelegramRequestError.name;
  }
}

interface TelegramAnswer {
  ok: boolean;
  description?: string;
}

/** The one Bot API method the report needs. */
export class TelegramBotApi implements TelegramMessageSender {
  constructor(
    private readonly botToken: string,
    private readonly fetchFn: FetchFunction,
  ) {}

  async sendMessage(chatId: string, html: string): Promise<void> {
    const response = await this.post('sendMessage', {
      chat_id: chatId,
      text: html,
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
    });
    if (!response.ok) {
      throw new TelegramRequestError(`${response.status} ${await describeFailure(response)}`);
    }
  }

  private async post(method: string, body: object): Promise<Response> {
    try {
      return await this.fetchFn(`${API_URL}/bot${this.botToken}/${method}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      // The network error may quote the URL, and with it the token.
      throw new Error('Telegram could not be reached');
    }
  }
}

async function describeFailure(response: Response): Promise<string> {
  const text = await response.text();
  try {
    const answer = JSON.parse(text) as TelegramAnswer;
    return answer.description ?? response.statusText;
  } catch {
    return text;
  }
}
