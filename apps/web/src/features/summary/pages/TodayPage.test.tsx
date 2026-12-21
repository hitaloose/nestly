import type { CategoryResponse, ConnectionResponse, TodaySummaryResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeCategoriesApi } from '../../categories/testing/fake-categories-api';
import { FakeSyncApi } from '../../settings/testing/fake-sync-api';
import { aDaySpending, aTodaySummary, RESTAURANTS, TRANSPORT } from '../testing/summary-builders';
import { FakeSummaryApi } from '../testing/fake-summary-api';
import { TodayPage } from './TodayPage';

// 19 dez 2026, 09:00 in São Paulo.
const NOW = new Date('2026-12-19T12:00:00.000Z');

const NUBANK: ConnectionResponse = {
  itemId: 'item-nubank',
  institution: 'Nubank',
  status: 'active',
  lastSyncedAt: '2026-12-19T09:02:00.000Z',
  consentExpiresAt: null,
};

const CATEGORIES: CategoryResponse[] = [
  { ...RESTAURANTS, archived: false },
  { ...TRANSPORT, archived: false },
];

interface RenderOptions {
  summary?: TodaySummaryResponse;
  connections?: ConnectionResponse[];
}

function renderPage({ summary = aTodaySummary(), connections = [NUBANK] }: RenderOptions = {}) {
  const summaryApi = new FakeSummaryApi(summary);
  const syncApi = new FakeSyncApi({
    connections,
    schedule: { time: '07:00', nextRunAt: '2026-12-20T10:00:00.000Z' },
    syncResult: { created: 0, updated: 0, syncedAt: NUBANK.lastSyncedAt },
  });
  const categoriesApi = new FakeCategoriesApi(CATEGORIES);
  stubFetch((request) => {
    if (request.path.startsWith('/api/sync')) return syncApi.handle(request);
    if (request.path.startsWith('/api/categories')) return categoriesApi.handle(request);
    if (request.path.startsWith('/api/bill-payments')) return { status: 200, body: [] };
    return summaryApi.handle(request);
  });
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={['/']}>
        <TodayPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

async function findHero() {
  return screen.findByRole('region', { name: 'Gasto hoje' });
}

describe('TodayPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the date of today above the title and when the data was last synced', async () => {
    renderPage();

    const header = screen.getByRole('banner');
    expect(await within(header).findByText('Sábado, 19 de dezembro')).toBeInTheDocument();
    expect(await within(header).findByText('Sincronizado às 06:02')).toBeInTheDocument();
  });

  it('tells when the last sync was not today', async () => {
    renderPage({ connections: [{ ...NUBANK, lastSyncedAt: '2026-12-18T09:02:00.000Z' }] });

    expect(await screen.findByText('Sincronizado ontem às 06:02')).toBeInTheDocument();
  });

  it('says so before the first sync', async () => {
    renderPage({ connections: [] });

    expect(await screen.findByText('Ainda não sincronizado')).toBeInTheDocument();
  });

  it('shows what was spent today and yesterday', async () => {
    renderPage();

    const hero = await findHero();
    expect(hero).toHaveTextContent('R$ 164,90');
    expect(hero).toHaveTextContent('2 compras · Mercado Pago e Nubank');
    expect(hero).toHaveTextContent('Ontem: R$ 23,50 · 1 compra');
  });

  it('compares the month spending with the plan and tells what is left', async () => {
    renderPage();

    const hero = await findHero();
    expect(hero).toHaveTextContent('dezembro');
    expect(hero).toHaveTextContent('R$ 3.412,90 de R$ 5.800,00');
    expect(within(hero).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '59');
    expect(hero).toHaveTextContent('Restam R$ 2.387,10 para os próximos 12 dias');
  });

  it('tells how much the month went over the plan', async () => {
    const summary = aTodaySummary();
    renderPage({ summary: { ...summary, month: { ...summary.month, freeCents: -1000 } } });

    expect(await findHero()).toHaveTextContent('Passou R$ 10,00 do planejado');
  });

  it('shows only the month spending when no category has a limit', async () => {
    const summary = aTodaySummary();
    renderPage({
      summary: { ...summary, month: { ...summary.month, plannedCents: 0, freeCents: -341290 } },
    });

    const hero = await findHero();
    expect(hero).toHaveTextContent('R$ 3.412,90 gastos');
    expect(within(hero).queryByRole('progressbar')).not.toBeInTheDocument();
    expect(hero).not.toHaveTextContent('planejado');
  });

  it('lists every category with a limit, flagging the ones over it', async () => {
    renderPage();

    const list = await screen.findByRole('list', { name: 'Limites do mês' });
    const [leisure, market, transport] = within(list).getAllByRole('listitem');
    expect(leisure).toHaveTextContent('Lazer');
    expect(leisure).toHaveTextContent('Estourou');
    expect(leisure).toHaveTextContent('R$ 432 / 400');
    expect(market).toHaveTextContent('Mercado');
    expect(market).not.toHaveTextContent('Estourou');
    expect(within(market!).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '92');
    expect(leisure).toHaveTextContent('Passou R$ 32,00 do limite');
    expect(transport).toHaveTextContent('R$ 210 / 600');
    expect(transport).toHaveTextContent('Disponível R$ 390,00');
    expect(transport).toHaveTextContent('R$ 210,00 por semana · R$ 30,00 por dia');
    expect(within(transport!).getByRole('link')).toHaveAttribute(
      'href',
      '/budget/categories/transport?month=2026-12',
    );
    expect(screen.getByRole('link', { name: 'Ver orçamento' })).toHaveAttribute('href', '/budget');
  });

  it('leaves out the categories section when none has a limit', async () => {
    renderPage({ summary: aTodaySummary({ limits: [] }) });

    await findHero();
    expect(screen.queryByRole('list', { name: 'Limites do mês' })).not.toBeInTheDocument();
  });

  it('lists the purchases of today and of yesterday', async () => {
    renderPage();

    const today = await screen.findByRole('list', { name: 'Compras de hoje' });
    expect(within(today).getByText('iFood')).toBeInTheDocument();
    expect(within(today).getByText('Posto Shell')).toBeInTheDocument();
    const yesterday = screen.getByRole('list', { name: 'Compras de ontem' });
    expect(within(yesterday).getByText('Uber')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todas' })).toHaveAttribute(
      'href',
      '/transactions',
    );
  });

  it('says when a day still has no purchase', async () => {
    renderPage({ summary: aTodaySummary({ today: aDaySpending() }) });

    expect(await screen.findByText('Nenhuma compra ainda.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Compras de ontem' })).toBeInTheDocument();
  });

  it('says it once when neither day has a purchase', async () => {
    renderPage({
      summary: aTodaySummary({
        today: aDaySpending(),
        yesterday: aDaySpending({ date: '2026-12-18' }),
      }),
    });

    expect(await screen.findByText('Nenhuma compra hoje nem ontem.')).toBeInTheDocument();
    expect(screen.queryByText('Nenhuma compra ainda.')).not.toBeInTheDocument();
  });

  it('opens the purchase details when a purchase is tapped', async () => {
    renderPage();

    const today = await screen.findByRole('list', { name: 'Compras de hoje' });
    await user().click(within(today).getByText('iFood'));

    expect(await screen.findByRole('dialog', { name: 'iFood' })).toBeInTheDocument();
  });
});
