import {
  formatMoney,
  type CategoryLimitResponse,
  type CategoryResponse,
  type LearnedMerchantCountsResponse,
} from '@nestly/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeBudgetApi } from '../../budget/testing/fake-budget-api';
import { FakeCategoriesApi } from '../testing/fake-categories-api';
import { CategoriesPage } from './CategoriesPage';

const MARKET: CategoryResponse = {
  id: 'market',
  name: 'Mercado',
  color: '#2A5F96',
  archived: false,
};
const HEALTH: CategoryResponse = { id: 'health', name: 'Saúde', color: '#B23A48', archived: false };
const MARKET_LIMIT = `Limite ${formatMoney(120000)}`;
const LEISURE: CategoryResponse = {
  id: 'leisure',
  name: 'Lazer',
  color: '#B8417A',
  archived: true,
};

function renderPage(
  categories: CategoryResponse[] = [HEALTH, MARKET],
  learnedMerchantCounts: LearnedMerchantCountsResponse = [],
  limits: CategoryLimitResponse[] = [],
) {
  const api = new FakeCategoriesApi(categories);
  api.learnedMerchantCounts = learnedMerchantCounts;
  const budgetApi = new FakeBudgetApi({}, limits);
  const fetchSpy = stubFetch((request) => budgetApi.handleRequest(request) ?? api.handle(request));
  renderWithProviders(<CategoriesPage />);
  return { fetchSpy, budgetApi };
}

async function openSheetOf(name: string) {
  await userEvent.click(await screen.findByRole('button', { name }));
  return screen.getByRole('dialog', { name: 'Editar categoria' });
}

function activeList() {
  return screen.getByRole('list', { name: 'Categorias ativas' });
}

function archivedList() {
  return screen.getByRole('list', { name: 'Categorias arquivadas' });
}

async function namesIn(list: HTMLElement) {
  return within(list)
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label') ?? computeName(button));
}

function computeName(button: HTMLElement) {
  const labelledBy = button.getAttribute('aria-labelledby');
  return labelledBy ? document.getElementById(labelledBy)?.textContent : button.textContent;
}

describe('CategoriesPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the active categories in alphabetical order with their initials', async () => {
    renderPage();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mercado' })).toBeInTheDocument(),
    );
    expect(await namesIn(activeList())).toEqual(['Mercado', 'Saúde']);
  });

  it('shows how many merchants each category learned', async () => {
    renderPage(
      [HEALTH, MARKET, LEISURE],
      [
        { categoryId: 'market', count: 3 },
        { categoryId: 'health', count: 1 },
        { categoryId: 'leisure', count: 2 },
      ],
    );

    expect(await screen.findByRole('button', { name: 'Mercado' })).toHaveAccessibleDescription(
      'Sem limite · 3 lojas aprendidas',
    );
    expect(screen.getByRole('button', { name: 'Saúde' })).toHaveAccessibleDescription(
      'Sem limite · 1 loja aprendida',
    );
    expect(
      within(archivedList()).getByRole('button', { name: 'Lazer' }),
    ).toHaveAccessibleDescription('2 lojas aprendidas');
  });

  it('links back to Ajustes', () => {
    renderPage();

    expect(screen.getByRole('link', { name: 'Ajustes' })).toHaveAttribute('href', '/settings');
  });

  it('lists archived categories in their own section', async () => {
    renderPage([MARKET, LEISURE]);

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Arquivadas' })).toBeInTheDocument(),
    );
    expect(within(archivedList()).getByRole('button', { name: 'Lazer' })).toBeInTheDocument();
    expect(within(activeList()).queryByRole('button', { name: 'Lazer' })).not.toBeInTheDocument();
  });

  it('hides the archived section when nothing is archived', async () => {
    renderPage();

    await screen.findByRole('button', { name: 'Mercado' });
    expect(screen.queryByRole('heading', { name: 'Arquivadas' })).not.toBeInTheDocument();
  });

  it('creates a category with the chosen color', async () => {
    const { fetchSpy } = renderPage();
    await screen.findByRole('button', { name: 'Mercado' });

    await userEvent.type(screen.getByLabelText('Nome da categoria'), 'Farmácia');
    await userEvent.click(screen.getByRole('radio', { name: 'Vermelho' }));
    await userEvent.click(screen.getByRole('button', { name: 'Criar' }));

    expect(
      await within(activeList()).findByRole('button', { name: 'Farmácia' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nome da categoria')).toHaveValue('');
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/categories',
      expect.objectContaining({ body: JSON.stringify({ name: 'Farmácia', color: '#B23A48' }) }),
    );
  });

  it('does not allow creating a category without a name', async () => {
    renderPage();

    expect(screen.getByRole('button', { name: 'Criar' })).toBeDisabled();
  });

  it('explains when the name already exists', async () => {
    renderPage();
    await screen.findByRole('button', { name: 'Mercado' });

    await userEvent.type(screen.getByLabelText('Nome da categoria'), 'saude');
    await userEvent.click(screen.getByRole('button', { name: 'Criar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe uma categoria com esse nome.',
    );
  });

  it('renames a category from the edit sheet', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Mercado' }));

    const sheet = screen.getByRole('dialog', { name: 'Editar categoria' });
    const nameField = within(sheet).getByLabelText('Nome');
    await userEvent.clear(nameField);
    await userEvent.type(nameField, 'Supermercado');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(
      await within(activeList()).findByRole('button', { name: 'Supermercado' }),
    ).toBeInTheDocument();
  });

  it('shows the edit error inside the sheet', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Mercado' }));

    const sheet = screen.getByRole('dialog', { name: 'Editar categoria' });
    const nameField = within(sheet).getByLabelText('Nome');
    await userEvent.clear(nameField);
    await userEvent.type(nameField, 'Saude');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));

    expect(await within(sheet).findByRole('alert')).toHaveTextContent(
      'Já existe uma categoria com esse nome.',
    );
  });

  it('archives a category and moves it to Arquivadas', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Mercado' }));

    await userEvent.click(screen.getByRole('button', { name: 'Arquivar' }));

    expect(
      await within(archivedList()).findByRole('button', { name: 'Mercado' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reactivates an archived category', async () => {
    renderPage([MARKET, LEISURE]);
    await userEvent.click(
      await within(await screen.findByRole('list', { name: 'Categorias arquivadas' })).findByRole(
        'button',
        { name: 'Lazer' },
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Reativar' }));

    expect(await within(activeList()).findByRole('button', { name: 'Lazer' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Arquivadas' })).not.toBeInTheDocument();
  });

  it('shows the limit in force of each active category', async () => {
    renderPage([HEALTH, MARKET], [], [{ categoryId: 'market', amountCents: 120000 }]);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mercado' })).toHaveAccessibleDescription(
        MARKET_LIMIT,
      ),
    );
    expect(screen.getByRole('button', { name: 'Saúde' })).toHaveAccessibleDescription('Sem limite');
  });

  it('sets the monthly limit from the edit sheet', async () => {
    const { budgetApi } = renderPage();
    const sheet = await openSheetOf('Mercado');

    await userEvent.type(within(sheet).getByLabelText('Limite mensal'), '1.200,00');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(budgetApi.calls).toEqual([
      { method: 'PUT', path: '/api/budget/limits/market', body: { amountCents: 120000 } },
    ]);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mercado' })).toHaveAccessibleDescription(
        MARKET_LIMIT,
      ),
    );
  });

  it('removes the limit when the field is cleared', async () => {
    const { budgetApi } = renderPage([MARKET], [], [{ categoryId: 'market', amountCents: 120000 }]);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mercado' })).toHaveAccessibleDescription(
        MARKET_LIMIT,
      ),
    );
    const sheet = await openSheetOf('Mercado');
    const limitField = within(sheet).getByLabelText('Limite mensal');
    expect(limitField).toHaveValue('1.200,00');

    await userEvent.clear(limitField);
    await userEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));

    await waitFor(() =>
      expect(budgetApi.calls).toEqual([
        { method: 'PUT', path: '/api/budget/limits/market', body: { amountCents: null } },
      ]),
    );
  });

  it('leaves the limit alone when only the name changes', async () => {
    const { budgetApi } = renderPage();
    const sheet = await openSheetOf('Mercado');

    await userEvent.type(within(sheet).getByLabelText('Nome'), ' e feira');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(budgetApi.calls).toEqual([]);
  });

  it('does not save a limit that is not an amount', async () => {
    renderPage();
    const sheet = await openSheetOf('Mercado');

    await userEvent.type(within(sheet).getByLabelText('Limite mensal'), 'muito');

    expect(within(sheet).getByRole('button', { name: 'Salvar' })).toBeDisabled();
  });

  it('has no limit field for an archived category', async () => {
    renderPage([MARKET, LEISURE]);
    await userEvent.click(
      await within(await screen.findByRole('list', { name: 'Categorias arquivadas' })).findByRole(
        'button',
        { name: 'Lazer' },
      ),
    );

    const sheet = screen.getByRole('dialog', { name: 'Editar categoria' });
    expect(within(sheet).queryByLabelText('Limite mensal')).not.toBeInTheDocument();
  });
});
