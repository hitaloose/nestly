import type {
  CardResponse,
  CategoryResponse,
  PaymentCandidateResponse,
  RecurringExpenseResponse,
} from '@nestly/shared';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeRecurringApi } from '../testing/fake-recurring-api';
import { NUBANK_CARD, aRecurringExpense, anEstimatedExpense } from '../testing/recurring-builders';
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

const CARDS: CardResponse[] = [
  { id: 'mp-card', institution: 'Mercado Pago', name: 'Visa' },
  { id: 'nubank-card', institution: 'Nubank', name: 'Ultravioleta' },
];
const NETFLIX_CHARGE: PaymentCandidateResponse = {
  transactionId: 'netflix-nov',
  displayName: 'NETFLIX.COM',
  amountCents: 4490,
  occurredOn: '2026-11-10',
  institution: 'Nubank',
};
const NETFLIX = aRecurringExpense({
  id: 'netflix',
  name: 'Netflix',
  dueDay: 10,
  startMonth: '2026-12',
  currentAmountCents: 4490,
  card: NUBANK_CARD,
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

  describe('deleting an expense registered by mistake', () => {
    const DELETE_CALL = { method: 'DELETE', path: '/api/recurring/rent', body: undefined };
    const CONFIRM_LABEL = 'Confirmar: excluir e apagar as contas em aberto';

    async function openSheet(name: string) {
      await user().click(await screen.findByRole('button', { name: new RegExp(name) }));
      return screen.getByRole('dialog', { name });
    }

    async function askToDelete(sheet: HTMLElement) {
      await user().click(within(sheet).getByRole('button', { name: 'Excluir recorrente' }));
    }

    it('deletes it after confirming, even when it is already ending', async () => {
      const api = renderPage([aRecurringExpense({ endMonth: '2026-12' }), ENERGY]);
      const sheet = await openSheet('Aluguel');

      await askToDelete(sheet);
      expect(api.calls).toEqual([]);
      await user().click(within(sheet).getByRole('button', { name: CONFIRM_LABEL }));

      expect(api.calls).toEqual([DELETE_CALL]);
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(screen.queryByRole('button', { name: /Aluguel/ })).not.toBeInTheDocument();
    });

    it('deletes nothing when cancelled', async () => {
      const api = renderPage();
      const sheet = await openSheet('Aluguel');

      await askToDelete(sheet);
      await user().click(within(sheet).getByRole('button', { name: 'Cancelar' }));

      expect(within(sheet).getByRole('button', { name: 'Excluir recorrente' })).toBeInTheDocument();
      expect(api.calls).toEqual([]);
    });

    it('is not offered once a bill was paid', async () => {
      renderPage();
      const sheet = await openSheet('Energia');

      expect(
        within(sheet).getByRole('button', { name: 'Encerrar recorrente' }),
      ).toBeInTheDocument();
      expect(
        within(sheet).queryByRole('button', { name: 'Excluir recorrente' }),
      ).not.toBeInTheDocument();
    });

    it('explains when a bill was paid in the meantime', async () => {
      const api = renderPage();
      const sheet = await openSheet('Aluguel');
      api.paidMeanwhile.add('rent');

      await askToDelete(sheet);
      await user().click(within(sheet).getByRole('button', { name: CONFIRM_LABEL }));

      expect(
        await within(sheet).findByText(
          'Essa recorrente já teve conta paga. Encerre em vez de excluir.',
        ),
      ).toBeInTheDocument();
    });
  });

  describe('charged to a card', () => {
    function renderWithCards(expenses: RecurringExpenseResponse[] = []) {
      const api = renderPage(expenses);
      api.cards = CARDS;
      api.cardCharges = { 'nubank-card': [NETFLIX_CHARGE] };
      return api;
    }

    async function openNewSheet() {
      await user().click(await screen.findByRole('button', { name: '+ Nova' }));
      return screen.getByRole('dialog', { name: 'Nova recorrente' });
    }

    it('creates a subscription from an earlier charge, filling its amount and day', async () => {
      const api = renderWithCards();
      const sheet = await openNewSheet();

      await user().type(within(sheet).getByLabelText('Nome'), 'Netflix');
      await user().click(within(sheet).getByRole('button', { name: 'Assinaturas' }));
      await user().click(await within(sheet).findByRole('button', { name: 'Nubank' }));
      await within(sheet).findByRole('option', { name: /NETFLIX.COM · 10\/11 · R\$\s44,90/ });
      await user().selectOptions(
        within(sheet).getByLabelText('Qual compra é essa cobrança?'),
        'netflix-nov',
      );

      expect(within(sheet).getByLabelText('Valor mensal')).toHaveValue('44,90');
      expect(within(sheet).getByLabelText('Cobra todo dia')).toHaveValue('10');
      await user().click(within(sheet).getByRole('button', { name: 'Salvar recorrente' }));

      expect(api.calls[0]?.body).toMatchObject({
        name: 'Netflix',
        amountCents: 4490,
        dueDay: 10,
        cardAccountId: 'nubank-card',
        chargeTransactionId: 'netflix-nov',
      });
      expect(await screen.findByRole('button', { name: /Netflix/ })).toHaveTextContent(
        'Assinaturas · Nubank · dia 10',
      );
    });

    it('keeps the amount and day already typed when a charge is chosen', async () => {
      renderWithCards();
      const sheet = await openNewSheet();

      await user().type(within(sheet).getByLabelText('Valor mensal'), '59,90');
      await user().type(within(sheet).getByLabelText('Vence todo dia'), '12');
      await user().click(await within(sheet).findByRole('button', { name: 'Nubank' }));
      await within(sheet).findByRole('option', { name: /NETFLIX/ });
      await user().selectOptions(
        within(sheet).getByLabelText('Qual compra é essa cobrança?'),
        'netflix-nov',
      );

      expect(within(sheet).getByLabelText('Valor mensal')).toHaveValue('59,90');
      expect(within(sheet).getByLabelText('Cobra todo dia')).toHaveValue('12');
    });

    it('explains what to do when it was never charged, and forgets the charge of another card', async () => {
      const api = renderWithCards();
      const sheet = await openNewSheet();
      await user().type(within(sheet).getByLabelText('Nome'), 'Academia');
      await user().type(within(sheet).getByLabelText('Valor mensal'), '99,00');
      await user().type(within(sheet).getByLabelText('Vence todo dia'), '5');
      await user().click(within(sheet).getByRole('button', { name: 'Moradia' }));
      await user().click(await within(sheet).findByRole('button', { name: 'Nubank' }));
      expect(within(sheet).getByText(/Vincule a 1ª cobrança/)).toBeInTheDocument();
      await within(sheet).findByRole('option', { name: /NETFLIX/ });
      await user().selectOptions(
        within(sheet).getByLabelText('Qual compra é essa cobrança?'),
        'netflix-nov',
      );

      await user().click(within(sheet).getByRole('button', { name: 'Mercado Pago' }));
      await user().click(within(sheet).getByRole('button', { name: 'Salvar recorrente' }));

      expect(api.calls[0]?.body).toMatchObject({ cardAccountId: 'mp-card' });
      expect(api.calls[0]?.body).not.toHaveProperty('chargeTransactionId');
    });

    it('offers no card when no bank has one', async () => {
      renderPage([]);
      const sheet = await openNewSheet();
      await within(sheet).findByRole('button', { name: 'Moradia' });

      expect(within(sheet).queryByText('Cartão')).not.toBeInTheDocument();
    });

    it('tells how the charge is recognized', async () => {
      renderWithCards([NETFLIX]);
      await user().click(await screen.findByRole('button', { name: /Netflix/ }));

      const sheet = screen.getByRole('dialog', { name: 'Netflix' });
      expect(within(sheet).getByText(/Fixa · Moradia · cobra dia 10/)).toBeInTheDocument();
      expect(
        within(sheet).getByText('Cai no Nubank. O app reconhece a cobrança por NETFLIX.COM.'),
      ).toBeInTheDocument();
    });

    it('puts an existing expense on a card', async () => {
      const api = renderWithCards([aRecurringExpense()]);
      await user().click(await screen.findByRole('button', { name: /Aluguel/ }));
      const sheet = screen.getByRole('dialog', { name: 'Aluguel' });
      await user().click(within(sheet).getByRole('button', { name: 'Editar cadastro' }));

      await user().click(await within(sheet).findByRole('button', { name: 'Nubank' }));
      await user().click(within(sheet).getByRole('button', { name: 'Salvar cadastro' }));

      expect(api.calls).toContainEqual({
        method: 'PATCH',
        path: '/api/recurring/rent',
        body: { name: 'Aluguel', dueDay: 5, cardAccountId: 'nubank-card' },
      });
    });

    it('takes an expense off its card', async () => {
      const api = renderWithCards([NETFLIX]);
      await user().click(await screen.findByRole('button', { name: /Netflix/ }));
      const sheet = screen.getByRole('dialog', { name: 'Netflix' });
      await user().click(within(sheet).getByRole('button', { name: 'Editar cadastro' }));
      expect(
        await within(sheet).findByRole('option', { name: 'Manter NETFLIX.COM' }),
      ).toBeInTheDocument();

      await user().click(within(sheet).getByRole('button', { name: 'Sem cartão' }));
      await user().click(within(sheet).getByRole('button', { name: 'Salvar cadastro' }));

      expect(api.calls).toContainEqual({
        method: 'PATCH',
        path: '/api/recurring/netflix',
        body: { name: 'Netflix', dueDay: 10, cardAccountId: null },
      });
    });
  });
});
