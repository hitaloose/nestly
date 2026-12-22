import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeDailyReportApi } from '../testing/fake-daily-report-api';
import { TelegramSection } from './TelegramSection';

function renderSection(api = new FakeDailyReportApi({ configured: true, chatCount: 2 })) {
  stubFetch(api.handle);
  renderWithProviders(<TelegramSection />);
  return api;
}

const sendButton = () => screen.getByRole('button', { name: 'Enviar relatório agora' });

describe('TelegramSection', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('tells when the daily report goes out and to how many chats', async () => {
    renderSection();

    expect(screen.getByRole('heading', { name: 'Telegram' })).toBeInTheDocument();
    expect(
      await screen.findByText('Depois da busca diária, quando há compras novas · 2 chats'),
    ).toBeInTheDocument();
  });

  it('sends the report on demand and tells how many chats got it', async () => {
    const api = renderSection();
    await screen.findByText(/2 chats/);

    await userEvent.click(sendButton());

    expect(await screen.findByRole('status')).toHaveTextContent('Enviado para 2 chats');
    expect(api.sendRequests).toBe(1);
  });

  it('warns when no chat got the report', async () => {
    const api = new FakeDailyReportApi({ configured: true, chatCount: 2 });
    api.delivery = { sentTo: 0, failedTo: 2 };
    renderSection(api);
    await screen.findByText(/2 chats/);

    await userEvent.click(sendButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O Telegram recusou o envio para os 2 chats',
    );
  });

  it('explains when sending fails', async () => {
    const api = new FakeDailyReportApi({ configured: true, chatCount: 2 });
    api.failSendWith = { status: 500, body: { error: 'InternalServerError', message: 'boom' } };
    renderSection(api);
    await screen.findByText(/2 chats/);

    await userEvent.click(sendButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível enviar agora. Tente de novo.',
    );
  });

  it('cannot send while the bot is not configured', async () => {
    renderSection(new FakeDailyReportApi({ configured: false, chatCount: 0 }));

    expect(
      await screen.findByText('Defina TELEGRAM_NESTLY_BOT_TOKEN e TELEGRAM_CHAT_IDS para enviar'),
    ).toBeInTheDocument();
    expect(sendButton()).toBeDisabled();
  });
});
