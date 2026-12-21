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

const RESTAURANTS = { id: 'restaurants', name: 'Restaurantes', color: '#A4541A' };
const CATEGORIES: CategoryResponse[] = [{ ...RESTAURANTS, archived: false }];

function renderPage(transaction: TransactionResponse) {
  const transactionsApi = new FakeTransactionsApi([transaction], [RESTAURANTS]);
  const categoriesApi = new FakeCategoriesApi(CATEGORIES);
  stubFetch((request) =>
    request.path.startsWith('/api/categories')
      ? categoriesApi.handle(request)
      : transactionsApi.handle(request),
  );
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={['/transactions?month=2026-12']}>
        <TransactionsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('TransactionsPage purchase details', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens the details of a purchase before anything else', async () => {
    renderPage(aTransaction({ category: RESTAURANTS, classificationStatus: 'auto' }));

    await userEvent.click(await screen.findByRole('button', { name: /iFood/ }));

    const sheet = screen.getByRole('dialog', { name: 'iFood' });
    expect(within(sheet).getByText('R$ 64,90')).toBeInTheDocument();
    expect(within(sheet).getByText('Restaurantes')).toBeInTheDocument();
    expect(within(sheet).getByText('No extrato').nextSibling).toHaveTextContent('IFD*IFOOD');
    expect(within(sheet).queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('opens the details of a purchase to review too', async () => {
    renderPage(
      aTransaction({
        category: RESTAURANTS,
        classificationStatus: 'needs_review',
        suggestedCategories: [RESTAURANTS],
      }),
    );

    await userEvent.click(await screen.findByRole('button', { name: /iFood/ }));

    const sheet = screen.getByRole('dialog', { name: 'iFood' });
    expect(within(sheet).getByText('Sem certeza da categoria')).toBeInTheDocument();
  });
});
