import { TelegramBotApi, TelegramRequestError } from './telegram-bot-api';

const TOKEN = '123456:secret-token';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('TelegramBotApi', () => {
  let fetchFn: jest.Mock<Promise<Response>, [string, RequestInit]>;
  let api: TelegramBotApi;

  beforeEach(() => {
    fetchFn = jest.fn().mockResolvedValue(jsonResponse(200, { ok: true, result: {} }));
    api = new TelegramBotApi(TOKEN, fetchFn);
  });

  it('sends an HTML message without link previews', async () => {
    await api.sendMessage('-100', '<b>Oi</b>');

    expect(fetchFn).toHaveBeenCalledWith(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: '-100',
        text: '<b>Oi</b>',
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
      }),
    });
  });

  it('fails with what Telegram answered, never with the token', async () => {
    fetchFn.mockResolvedValue(
      jsonResponse(400, { ok: false, description: 'Bad Request: chat not found' }),
    );

    const sending = api.sendMessage('-100', 'Oi');

    await expect(sending).rejects.toThrow(TelegramRequestError);
    await expect(sending).rejects.toThrow('400 Bad Request: chat not found');
    await expect(sending).rejects.not.toThrow(TOKEN);
  });

  it('fails when the answer is not JSON', async () => {
    fetchFn.mockResolvedValue(new Response('Bad Gateway', { status: 502 }));

    await expect(api.sendMessage('-100', 'Oi')).rejects.toThrow('502 Bad Gateway');
  });

  it('fails without the token when the network is down', async () => {
    fetchFn.mockRejectedValue(new TypeError(`fetch failed for bot${TOKEN}`));

    const sending = api.sendMessage('-100', 'Oi');

    await expect(sending).rejects.toThrow('Telegram could not be reached');
    await expect(sending).rejects.not.toThrow(TOKEN);
  });
});
