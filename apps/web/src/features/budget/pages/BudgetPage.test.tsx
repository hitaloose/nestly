import type { MonthBudgetResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { aCategoryBudget, aMonthBudget, HOME } from '../testing/budget-builders';
import { FakeBudgetApi } from '../testing/fake-budget-api';
import { BudgetPage } from './BudgetPage';

// 19 dez 2026 in São Paulo.
const NOW = new Date('2026-12-19T12:00:00.000Z');

function renderPage(
  budgetsByMonth: Record<string, MonthBudgetResponse> = { '2026-12': aMonthBudget() },
) {
  stubFetch(new FakeBudgetApi(budgetsByMonth).handle);
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={['/budget']}>
        <BudgetPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

function rowOf(list: HTMLElement, name: string) {
  return within(list).getByText(name).closest('li')!;
}

describe('BudgetPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('sums up what was planned, spent and is left in the month', async () => {
    renderPage();

    const summary = await screen.findByRole('region', { name: 'Resumo do mês' });
    expect(within(summary).getByText('Planejado').nextSibling).toHaveTextContent('R$ 1.600,00');
    expect(within(summary).getByText('Gasto').nextSibling).toHaveTextContent('R$ 3.412,00');
    expect(within(summary).getByText('Livre').nextSibling).toHaveTextContent('-R$ 1.812,00');
  });

  it('shows each category with a limit, how much of it was spent and how close it is', async () => {
    renderPage();

    const limited = await screen.findByRole('list', { name: 'Com limite' });
    const market = rowOf(limited, 'Mercado');
    expect(market).toHaveTextContent('R$ 1.104,00 de R$ 1.200,00');
    expect(market).toHaveTextContent('Perto do limite');
    expect(within(market).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '92');
    const leisure = rowOf(limited, 'Lazer');
    expect(leisure).toHaveTextContent('Passou do limite');
    expect(within(leisure).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('lists the spending without a limit, purchases without a category included', async () => {
    renderPage();

    const unlimited = await screen.findByRole('list', { name: 'Sem limite' });
    expect(rowOf(unlimited, 'Moradia')).toHaveTextContent('R$ 1.800,00');
    expect(rowOf(unlimited, 'Sem categoria')).toHaveTextContent('R$ 76,00');
    expect(within(unlimited).queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('leaves out the empty groups', async () => {
    renderPage({
      '2026-12': aMonthBudget({
        unlimited: [],
        uncategorizedCents: 0,
        limited: [aCategoryBudget({ spentCents: 0, status: 'normal' })],
      }),
    });

    expect(await screen.findByRole('list', { name: 'Com limite' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Sem limite' })).not.toBeInTheDocument();
  });

  it('says so when the month has neither limits nor spending', async () => {
    renderPage({});

    expect(await screen.findByText('Nenhum limite nem gasto neste mês.')).toBeInTheDocument();
  });

  it('moves to another month', async () => {
    renderPage({
      '2026-12': aMonthBudget(),
      '2027-01': aMonthBudget({
        month: '2027-01',
        limited: [],
        unlimited: [
          aCategoryBudget({ category: HOME, limitCents: null, spentCents: 195000, status: null }),
        ],
        uncategorizedCents: 0,
      }),
    });
    await screen.findByRole('list', { name: 'Com limite' });

    await user().click(screen.getByRole('button', { name: 'Próximo mês' }));

    const unlimited = await screen.findByRole('list', { name: 'Sem limite' });
    expect(rowOf(unlimited, 'Moradia')).toHaveTextContent('R$ 1.950,00');
    expect(screen.queryByRole('list', { name: 'Com limite' })).not.toBeInTheDocument();
  });

  it('links to the categories to edit the limits', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: /Editar limites/ })).toHaveAttribute(
      'href',
      '/settings/categories',
    );
  });
});
