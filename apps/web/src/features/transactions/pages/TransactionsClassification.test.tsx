import type { CategoryResponse, TransactionResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeCategoriesApi } from '../../categories/testing/fake-categories-api';
import { FakeTransactionsApi } from '../testing/fake-transactions-api';
import { aTransaction } from '../testing/transaction-builders';
import { TransactionsPage } from './TransactionsPage';

const NOW = new Date('2026-12-17T13:00:00.000Z');

const RESTAURANTS = { id: 'restaurants', name: 'Restaurantes', color: '#A4541A' };
const LEISURE = { id: 'leisure', name: 'Lazer', color: '#B8417A' };
const HOME = { id: 'home', name: 'Moradia', color: '#0F5E54' };
const PETS = { id: 'pets', name: 'Pets', color: '#5E6863' };

const CATEGORIES: CategoryResponse[] = [
  { ...RESTAURANTS, archived: false },
  { ...LEISURE, archived: false },
  { ...HOME, archived: false },
  { ...PETS, archived: true },
];

function buildTransactions(): TransactionResponse[] {
  return [
    aTransaction({
      id: 'ifood',
      displayName: 'iFood',
      category: RESTAURANTS,
      classificationStatus: 'auto',
    }),
    aTransaction({
      id: 'pag',
      displayName: 'Pag*JoaoSilva',
      amountCents: 2250,
      category: LEISURE,
      classificationStatus: 'needs_review',
      suggestedCategories: [LEISURE, HOME, RESTAURANTS],
    }),
    aTransaction({
      id: 'pag-older',
      displayName: 'Pag*JoaoSilva',
      amountCents: 1500,
      occurredOn: '2026-12-10',
      classificationStatus: 'unclassified',
    }),
  ];
}

function renderPage(transactions = buildTransactions()) {
  const transactionsApi = new FakeTransactionsApi(transactions, [RESTAURANTS, LEISURE, HOME, PETS]);
  const categoriesApi = new FakeCategoriesApi(CATEGORIES);
  stubFetch((request) =>
    request.path.startsWith('/api/categories')
      ? categoriesApi.handle(request)
      : transactionsApi.handle(request),
  );
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={['/transactions']}>
        <TransactionsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return transactionsApi;
}

async function reviewRow() {
  return (await screen.findByText('Sem certeza da categoria · Nubank')).closest('li')!;
}

describe('TransactionsPage classification', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('counts the purchases to review and filters them', async () => {
    renderPage();
    await screen.findByText('iFood');

    await userEvent.click(screen.getByRole('button', { name: 'Revisar · 1' }));

    expect(screen.queryByText('iFood')).not.toBeInTheDocument();
    expect(screen.getByText(/em 1 compra$/)).toHaveTextContent('R$ 22,50 em 1 compra');
  });

  it('hides the review filter when nothing needs review', async () => {
    renderPage([aTransaction({ displayName: 'iFood' })]);
    await screen.findByText('iFood');

    expect(screen.queryByRole('button', { name: /Revisar/ })).not.toBeInTheDocument();
  });

  it('offers the suggested categories of a purchase to review, remembering the merchant', async () => {
    const api = renderPage();
    const row = await reviewRow();
    const suggestions = within(row).getByRole('group', { name: 'Sugestões de categoria' });
    expect(
      within(suggestions)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Lazer', 'Moradia', 'Restaurantes', 'Outra…']);
    expect(
      within(row).getByRole('checkbox', { name: 'Usar sempre para “Pag*JoaoSilva”' }),
    ).toBeChecked();

    await userEvent.click(within(suggestions).getByRole('button', { name: 'Moradia' }));

    expect(api.categorizeCalls).toEqual([
      { transactionId: 'pag', categoryId: 'home', rememberMerchant: true },
    ]);
    expect(await screen.findAllByText('Moradia · Nubank')).toHaveLength(2);
    expect(screen.queryByText('Sem certeza da categoria · Nubank')).not.toBeInTheDocument();
  });

  it('categorizes only the purchase when "use always" is unchecked', async () => {
    const api = renderPage();
    const row = await reviewRow();

    await userEvent.click(within(row).getByRole('checkbox'));
    await userEvent.click(within(row).getByRole('button', { name: 'Lazer' }));

    expect(api.categorizeCalls).toEqual([
      { transactionId: 'pag', categoryId: 'leisure', rememberMerchant: false },
    ]);
  });

  it('picks another category from the sheet, keeping the review choice to remember', async () => {
    const api = renderPage();
    const row = await reviewRow();

    await userEvent.click(within(row).getByRole('button', { name: 'Outra…' }));

    const sheet = await screen.findByRole('dialog', { name: 'Categoria de Pag*JoaoSilva' });
    expect(within(sheet).getByRole('checkbox')).toBeChecked();
    expect(within(sheet).queryByRole('button', { name: 'Pets' })).not.toBeInTheDocument();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Restaurantes' }));

    expect(api.categorizeCalls).toEqual([
      { transactionId: 'pag', categoryId: 'restaurants', rememberMerchant: true },
    ]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('changes the category of any purchase from the sheet, without remembering by default', async () => {
    const api = renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /iFood/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Trocar' }));

    const sheet = await screen.findByRole('dialog', { name: 'Categoria de iFood' });
    expect(within(sheet).getByRole('button', { name: 'Restaurantes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      within(sheet).getByRole('checkbox', { name: 'Usar sempre para “iFood”' }),
    ).not.toBeChecked();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Lazer' }));

    expect(api.categorizeCalls).toEqual([
      { transactionId: 'ifood', categoryId: 'leisure', rememberMerchant: false },
    ]);
    expect(await screen.findByText('Lazer · Nubank')).toBeInTheDocument();
  });

  it('tells when the category could not be saved', async () => {
    const api = renderPage();
    api.failNextCategorize();

    await userEvent.click(await screen.findByRole('button', { name: /iFood/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Trocar' }));
    const sheet = await screen.findByRole('dialog');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Lazer' }));

    expect(await within(sheet).findByRole('alert')).toHaveTextContent(
      'Não foi possível salvar. Tente de novo.',
    );
  });
});
