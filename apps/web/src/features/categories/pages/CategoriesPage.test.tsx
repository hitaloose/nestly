import type { CategoryResponse, LearnedMerchantCountsResponse } from '@nestly/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeCategoriesApi } from '../testing/fake-categories-api';
import { CategoriesPage } from './CategoriesPage';

const MARKET: CategoryResponse = {
  id: 'market',
  name: 'Mercado',
  color: '#2A5F96',
  archived: false,
};
const HEALTH: CategoryResponse = { id: 'health', name: 'Saúde', color: '#B23A48', archived: false };
const LEISURE: CategoryResponse = {
  id: 'leisure',
  name: 'Lazer',
  color: '#B8417A',
  archived: true,
};

function renderPage(
  categories: CategoryResponse[] = [HEALTH, MARKET],
  learnedMerchantCounts: LearnedMerchantCountsResponse = [],
) {
  const api = new FakeCategoriesApi(categories);
  api.learnedMerchantCounts = learnedMerchantCounts;
  const fetchSpy = stubFetch(api.handle);
  renderWithProviders(<CategoriesPage />);
  return { fetchSpy };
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
    .map((button) => button.textContent);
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
    expect(await namesIn(activeList())).toEqual(['MMercado', 'SSaúde']);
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

    expect(await screen.findByText('3 lojas aprendidas')).toBeInTheDocument();
    expect(screen.getByText('1 loja aprendida')).toBeInTheDocument();
    expect(
      within(archivedList()).getByRole('button', { name: /2 lojas aprendidas/ }),
    ).toBeInTheDocument();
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
});
