import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeCategoriesApi } from '../../categories/testing/fake-categories-api';
import { FakeDailyReportApi } from '../testing/fake-daily-report-api';
import { FakeSyncApi } from '../testing/fake-sync-api';
import { SettingsPage } from './SettingsPage';

const CATEGORIES = [
  { id: 'market', name: 'Mercado', color: '#2A5F96', archived: false },
  { id: 'health', name: 'Saúde', color: '#B23A48', archived: false },
  { id: 'leisure', name: 'Lazer', color: '#B8417A', archived: true },
];

describe('SettingsPage', () => {
  beforeEach(() => {
    const categories = new FakeCategoriesApi(CATEGORIES);
    const sync = new FakeSyncApi({
      connections: [],
      schedule: { time: '07:00', nextRunAt: '2026-12-18T10:00:00.000Z' },
      syncResult: { created: 0, updated: 0, syncedAt: '2026-12-17T13:00:00.000Z' },
    });
    const dailyReport = new FakeDailyReportApi({ configured: true, chatCount: 2 });
    stubFetch((request) => {
      if (dailyReport.handles(request.path)) {
        return dailyReport.handle(request);
      }
      return request.path.startsWith('/api/sync')
        ? sync.handle(request)
        : categories.handle(request);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('links to Categorias with the number of active categories', async () => {
    renderWithProviders(<SettingsPage />);

    const link = await screen.findByRole('link', { name: /Categorias/ });
    expect(link).toHaveAttribute('href', '/settings/categories');
    expect(await within(link).findByText('2')).toBeInTheDocument();
  });

  it('links to the recurring expenses', () => {
    renderWithProviders(<SettingsPage />);

    expect(screen.getByRole('link', { name: /Despesas recorrentes/ })).toHaveAttribute(
      'href',
      '/settings/recurring',
    );
  });

  it('groups both links under Cadastros', () => {
    renderWithProviders(<SettingsPage />);

    expect(screen.getByRole('heading', { name: 'Cadastros' })).toBeInTheDocument();
  });

  it('shows the Meu Pluggy connections', async () => {
    renderWithProviders(<SettingsPage />);

    expect(screen.getByRole('heading', { name: 'Conexões · Meu Pluggy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar agora' })).toBeInTheDocument();
  });

  it('shows the Telegram daily report', () => {
    renderWithProviders(<SettingsPage />);

    expect(screen.getByRole('heading', { name: 'Telegram' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar relatório agora' })).toBeInTheDocument();
  });
});
