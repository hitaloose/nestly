import type { CategorySpendingResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../../../app/routes';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { aMonthlyEntry } from '../../recurring/testing/recurring-builders';
import { aTransaction } from '../../transactions/testing/transaction-builders';
import { aMonthBudget, HOME, MARKET } from '../testing/budget-builders';
import { FakeBudgetApi } from '../testing/fake-budget-api';

// 19 dez 2026 in São Paulo.
const NOW = new Date('2026-12-19T12:00:00.000Z');

const HOME_SPENDING: CategorySpendingResponse = {
  month: '2026-12',
  category: HOME,
  limitCents: 200000,
  spentCents: 187000,
  status: 'near_limit',
  purchases: [
    aTransaction({
      displayName: 'Leroy',
      amountCents: 7000,
      occurredOn: '2026-12-16',
      category: HOME,
      classificationStatus: 'auto',
    }),
  ],
  bills: [
    aMonthlyEntry({
      status: 'settled',
      actualCents: 180000,
      payment: {
        transactionId: 'rent-pix',
        displayName: 'Pix Imobiliária',
        amountCents: 180000,
        occurredOn: '2026-12-04',
        institution: 'Nubank',
      },
    }),
  ],
};

function renderAt(path: string, spendings: Record<string, CategorySpendingResponse>) {
  const api = new FakeBudgetApi({ '2026-12': aMonthBudget() });
  api.spendings = spendings;
  stubFetch(api.handle);
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );
}

describe('CategorySpendingPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the total of the category against its limit', async () => {
    renderAt('/budget/categories/home?month=2026-12', { 'categories/home 2026-12': HOME_SPENDING });

    expect(await screen.findByRole('heading', { name: 'Moradia' })).toBeInTheDocument();
    const total = screen.getByRole('region', { name: 'Total do mês' });
    expect(total).toHaveTextContent('R$ 1.870,00 de R$ 2.000,00');
    expect(within(total).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '94');
  });

  it('lists the bills and the purchases behind the total', async () => {
    renderAt('/budget/categories/home?month=2026-12', { 'categories/home 2026-12': HOME_SPENDING });

    const bill = await screen.findByRole('link', { name: /Aluguel/ });
    expect(bill).toHaveTextContent('R$ 1.800,00');
    expect(bill).toHaveTextContent('Paga com Pix Imobiliária');
    expect(bill).toHaveAttribute('href', '/transactions/bills?month=2026-12');
    const day = screen.getByRole('region', { name: '16 dez' });
    await userEvent.click(within(day).getByRole('button', { name: /Leroy/ }));
    expect(screen.getByRole('dialog', { name: 'Leroy' })).toBeInTheDocument();
  });

  it('goes back to the budget of the same month', async () => {
    renderAt('/budget/categories/home?month=2026-11', {});

    expect(screen.getByRole('link', { name: 'Orçamento', current: false })).toHaveAttribute(
      'href',
      '/budget?month=2026-11',
    );
  });

  it('says so when nothing was spent in the month', async () => {
    renderAt('/budget/categories/market?month=2026-12', {
      'categories/market 2026-12': {
        ...HOME_SPENDING,
        category: MARKET,
        spentCents: 0,
        purchases: [],
        bills: [],
      },
    });

    expect(await screen.findByText('Nenhum lançamento neste mês.')).toBeInTheDocument();
  });

  it('tells when the category could not be loaded', async () => {
    renderAt('/budget/categories/unknown?month=2026-12', {});

    expect(
      await screen.findByText('Não foi possível carregar os lançamentos.'),
    ).toBeInTheDocument();
  });

  it('opens from the budget, for a category and for the purchases without one', async () => {
    renderAt('/budget?month=2026-12', {
      'uncategorized 2026-12': {
        ...HOME_SPENDING,
        category: null,
        limitCents: null,
        status: null,
        bills: [],
        spentCents: 7000,
      },
    });
    expect(await screen.findByRole('link', { name: /Mercado/ })).toHaveAttribute(
      'href',
      '/budget/categories/market?month=2026-12',
    );

    await userEvent.click(screen.getByRole('link', { name: /Sem categoria/ }));

    expect(await screen.findByRole('heading', { name: 'Sem categoria' })).toBeInTheDocument();
    expect(await screen.findByText('Leroy')).toBeInTheDocument();
  });
});
