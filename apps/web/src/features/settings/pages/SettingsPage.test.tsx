import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { SettingsPage } from './SettingsPage';

const CATEGORIES = [
  { id: 'market', name: 'Mercado', color: '#2A5F96', archived: false },
  { id: 'health', name: 'Saúde', color: '#B23A48', archived: false },
  { id: 'leisure', name: 'Lazer', color: '#B8417A', archived: true },
];

describe('SettingsPage', () => {
  beforeEach(() => {
    stubFetch(() => ({ status: 200, body: CATEGORIES }));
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
});
