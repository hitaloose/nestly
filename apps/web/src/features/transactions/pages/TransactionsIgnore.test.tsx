import type { CategoryResponse, TransactionResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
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
const CATEGORIES: CategoryResponse[] = [{ ...RESTAURANTS, archived: false }];

function renderPage(transactions: TransactionResponse[]) {
  const transactionsApi = new FakeTransactionsApi(transactions, [RESTAURANTS]);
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

function ifood(overrides: Partial<TransactionResponse> = {}): TransactionResponse {
  return aTransaction({
    id: 'ifood',
    displayName: 'iFood',
    amountCents: 6490,
    category: RESTAURANTS,
    classificationStatus: 'auto',
    ...overrides,
  });
}

const TRANSFER = aTransaction({
  id: 'transfer',
  displayName: 'Transferência enviada',
  amountCents: 342000,
  occurredOn: '2026-12-16',
  classificationStatus: 'auto',
  category: RESTAURANTS,
});

describe('TransactionsPage ignoring purchases', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('ignores a purchase from its sheet, keeping it listed but struck through and out of the totals', async () => {
    const api = renderPage([ifood(), { ...TRANSFER }]);
    await userEvent.click(await screen.findByText('Transferência enviada'));

    await userEvent.click(screen.getByRole('button', { name: 'Ignorar nos gastos' }));

    expect(api.spendingCalls).toEqual(['ignore transfer']);
    expect(await screen.findByText('Ignorada nos gastos · Nubank')).toBeInTheDocument();
    expect(screen.getByText('Transferência enviada')).toHaveClass('line-through');
    expect(screen.getByText(/em 2 compras$/)).toHaveTextContent('R$ 64,90 em 2 compras');
  });

  it('counts an ignored purchase again', async () => {
    const api = renderPage([ifood(), { ...TRANSFER, ignored: true }]);
    expect(await screen.findByText(/em 2 compras$/)).toHaveTextContent('R$ 64,90');

    await userEvent.click(screen.getByText('Transferência enviada'));
    await userEvent.click(screen.getByRole('button', { name: 'Voltar a contar' }));

    expect(api.spendingCalls).toEqual(['unignore transfer']);
    expect(await screen.findByText(/em 2 compras$/)).toHaveTextContent('R$ 3.484,90');
  });

  it('leaves an ignored purchase out of the day total', async () => {
    renderPage([ifood(), ifood({ id: 'ignored', displayName: 'Pagamento', ignored: true })]);
    await screen.findByText('Pagamento');

    expect(screen.getAllByText('R$ 64,90').length).toBeGreaterThan(0);
    expect(screen.queryByText('R$ 129,80')).not.toBeInTheDocument();
  });

  it('leaves an ignored purchase out of the review', async () => {
    renderPage([
      ifood(),
      ifood({
        id: 'unsure',
        displayName: 'Pag*JoaoSilva',
        classificationStatus: 'needs_review',
        suggestedCategories: [RESTAURANTS],
        ignored: true,
      }),
    ]);
    await screen.findByText('Pag*JoaoSilva');

    expect(screen.queryByRole('button', { name: /Revisar/ })).not.toBeInTheDocument();
  });
});
