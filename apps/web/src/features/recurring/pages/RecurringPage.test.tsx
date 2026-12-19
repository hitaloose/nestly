import type { CategoryResponse, RecurringExpenseResponse } from '@nestly/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeRecurringApi } from '../testing/fake-recurring-api';
import { aRecurringExpense, anEstimatedExpense } from '../testing/recurring-builders';
import { RecurringPage } from './RecurringPage';

// 19 dez 2026 in São Paulo.
const NOW = new Date('2026-12-19T12:00:00.000Z');

const CATEGORIES: CategoryResponse[] = [
  { id: 'home', name: 'Moradia', color: '#0F5E54', archived: false },
  { id: 'subscriptions', name: 'Assinaturas', color: '#1F6F8B', archived: false },
  { id: 'pets', name: 'Pets', color: '#7A5F17', archived: true },
];

const ENERGY = anEstimatedExpense({
  recentSettlements: [
    { month: '2026-09', actualCents: 22600 },
    { month: '2026-10', actualCents: 21400 },
    { month: '2026-11', actualCents: 25100 },
  ],
});
const GYM = aRecurringExpense({
  id: 'gym',
  name: 'Academia',
  startMonth: '2026-01',
  endMonth: '2026-10',
  currentAmountCents: 9900,
});

function renderPage(expenses: RecurringExpenseResponse[] = [aRecurringExpense(), ENERGY, GYM]) {
  const api = new FakeRecurringApi(expenses, {}, CATEGORIES);
  stubFetch(api.handle);
  renderWithProviders(<RecurringPage />);
  return api;
}

function paragraphWithText(container: HTMLElement, text: string) {
  return within(container).getByText(
    (_, element) => element?.tagName === 'P' && element.textContent?.replace(/\s+/g, ' ') === text,
  );
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

describe('RecurringPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('separates fixed, estimated and ended expenses', async () => {
    renderPage();

    const fixed = await screen.findByRole('list', { name: 'Fixas' });
    expect(within(fixed).getByRole('button', { name: /Aluguel/ })).toHaveTextContent(
      'Moradia · dia 05 · desde Mar 2026',
    );
    expect(within(fixed).getByText('R$ 1.800,00')).toBeInTheDocument();
    const estimated = screen.getByRole('list', { name: 'Estimadas' });
    expect(within(estimated).getByText('≈ R$ 230,00')).toBeInTheDocument();
    expect(within(estimated).getByText(/Out/)).toHaveTextContent('Out R$ 214,00');
    const ended = screen.getByRole('list', { name: 'Encerradas' });
    expect(within(ended).getByRole('button', { name: /Academia/ })).toHaveTextContent(
      'até Out 2026',
    );
  });

  it('links to the monthly bills to settle the real amounts', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: /Contas do mês/ })).toHaveAttribute(
      'href',
      '/transactions/bills',
    );
  });

  it('creates a fixed recurring expense', async () => {
    const api = renderPage([]);
    await user().click(await screen.findByRole('button', { name: '+ Nova' }));
    const sheet = screen.getByRole('dialog', { name: 'Nova recorrente' });

    await user().type(within(sheet).getByLabelText('Nome'), 'Internet');
    await user().type(within(sheet).getByLabelText('Valor mensal'), '150,00');
    await user().type(within(sheet).getByLabelText('Vence todo dia'), '15');
    await user().click(within(sheet).getByRole('button', { name: 'Moradia' }));
    await user().click(within(sheet).getByRole('button', { name: 'Salvar recorrente' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/recurring',
      body: {
        name: 'Internet',
        kind: 'fixed',
        categoryId: 'home',
        dueDay: 15,
        startMonth: '2026-12',
        endMonth: null,
        amountCents: 15000,
      },
    });
    expect(await screen.findByRole('button', { name: /Internet/ })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('offers only active categories and explains the estimated kind', async () => {
    renderPage([]);
    await user().click(await screen.findByRole('button', { name: '+ Nova' }));
    const sheet = screen.getByRole('dialog', { name: 'Nova recorrente' });

    await user().click(within(sheet).getByRole('radio', { name: 'Estimada' }));

    expect(within(sheet).getByLabelText('Valor médio inicial')).toBeInTheDocument();
    expect(within(sheet).getByText(/Entra pela média/)).toBeInTheDocument();
    expect(await within(sheet).findByRole('button', { name: 'Assinaturas' })).toBeInTheDocument();
    expect(within(sheet).queryByRole('button', { name: 'Pets' })).not.toBeInTheDocument();
  });

  it('does not save while the amount is not a valid value', async () => {
    const api = renderPage([]);
    await user().click(await screen.findByRole('button', { name: '+ Nova' }));
    const sheet = screen.getByRole('dialog', { name: 'Nova recorrente' });

    await user().type(within(sheet).getByLabelText('Nome'), 'Internet');
    await user().type(within(sheet).getByLabelText('Valor mensal'), 'abc');
    await user().type(within(sheet).getByLabelText('Vence todo dia'), '15');
    await user().click(within(sheet).getByRole('button', { name: 'Moradia' }));

    expect(within(sheet).getByRole('button', { name: 'Salvar recorrente' })).toBeDisabled();
    expect(api.calls).toEqual([]);
  });

  it('shows the value history and adjusts a fixed expense from a future month', async () => {
    const api = renderPage();
    await user().click(await screen.findByRole('button', { name: /Aluguel/ }));
    const sheet = screen.getByRole('dialog', { name: 'Aluguel' });

    expect(within(sheet).getByText('Mar 2026 – atual')).toBeInTheDocument();
    expect(within(sheet).getByText('Vigente')).toBeInTheDocument();
    await user().type(within(sheet).getByLabelText('Novo valor'), '1.950,00');
    await user().selectOptions(within(sheet).getByLabelText('Vale a partir de'), '2027-03');

    expect(
      paragraphWithText(sheet, 'Até Fev 2027 nada muda: os meses continuam com R$ 1.800,00.'),
    ).toBeInTheDocument();
    expect(
      paragraphWithText(sheet, 'De Mar 2027 em diante, entra R$ 1.950,00 (+8,3%).'),
    ).toBeInTheDocument();
    await user().click(within(sheet).getByRole('button', { name: 'Salvar reajuste' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/recurring/rent/value-versions',
      body: { amountCents: 195000, effectiveFrom: '2027-03' },
    });
    expect(await within(sheet).findByText('A partir de Mar 2027')).toBeInTheDocument();
  });

  it('does not offer adjustments for an estimated expense', async () => {
    renderPage();
    await user().click(await screen.findByRole('button', { name: /Energia/ }));
    const sheet = screen.getByRole('dialog', { name: 'Energia' });

    expect(within(sheet).queryByLabelText('Novo valor')).not.toBeInTheDocument();
    expect(within(sheet).getByText(/Contas do mês/)).toBeInTheDocument();
  });

  it('edits the registration of an expense', async () => {
    const api = renderPage();
    await user().click(await screen.findByRole('button', { name: /Aluguel/ }));
    const sheet = screen.getByRole('dialog', { name: 'Aluguel' });

    await user().click(within(sheet).getByRole('button', { name: 'Editar cadastro' }));
    const name = within(sheet).getByLabelText('Nome');
    await user().clear(name);
    await user().type(name, 'Aluguel apto');
    const dueDay = within(sheet).getByLabelText('Vence todo dia');
    await user().clear(dueDay);
    await user().type(dueDay, '10');
    await user().click(within(sheet).getByRole('button', { name: 'Salvar cadastro' }));

    expect(api.calls).toContainEqual({
      method: 'PATCH',
      path: '/api/recurring/rent',
      body: { name: 'Aluguel apto', dueDay: 10 },
    });
  });

  it('ends an expense after confirming', async () => {
    const api = renderPage();
    await user().click(await screen.findByRole('button', { name: /Aluguel/ }));
    const sheet = screen.getByRole('dialog', { name: 'Aluguel' });

    await user().click(within(sheet).getByRole('button', { name: 'Encerrar recorrente' }));
    expect(api.calls).toEqual([]);
    await user().click(
      within(sheet).getByRole('button', { name: 'Confirmar: Dez 2026 é o último mês' }),
    );

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/recurring/rent/end',
      body: undefined,
    });
  });
});
