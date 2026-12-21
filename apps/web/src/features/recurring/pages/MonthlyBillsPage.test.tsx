import type { MonthlyEntryResponse, PaymentCandidateResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeRecurringApi } from '../testing/fake-recurring-api';
import { aMonthlyEntry, NUBANK_CARD } from '../testing/recurring-builders';
import { MonthlyBillsPage } from './MonthlyBillsPage';

// 19 dez 2026 in São Paulo.
const NOW = new Date('2026-12-19T12:00:00.000Z');

const RENT = aMonthlyEntry({ actualCents: 180000, status: 'settled' });
const INTERNET = aMonthlyEntry({
  id: 'internet-2026-12',
  recurringExpenseId: 'internet',
  name: 'Internet',
  dueDate: '2026-12-15',
  expectedCents: 15000,
});
const WATER = aMonthlyEntry({
  id: 'water-2026-12',
  recurringExpenseId: 'water',
  name: 'Água',
  kind: 'estimated',
  dueDate: '2026-12-22',
  expectedCents: 9500,
  actualCents: 10230,
  status: 'settled',
});
const ENERGY = aMonthlyEntry({
  id: 'energy-2026-12',
  recurringExpenseId: 'energy',
  name: 'Energia',
  kind: 'estimated',
  dueDate: '2026-12-20',
  expectedCents: 23000,
});
const RENT_PIX = {
  transactionId: 'rent-pix',
  displayName: 'Pix Imobiliária Lar',
  amountCents: 180000,
  occurredOn: '2026-11-30',
  institution: 'Nubank',
};
const INTERNET_CHARGE = {
  transactionId: 'vivo',
  displayName: 'Vivo Fibra',
  amountCents: 14990,
  occurredOn: '2026-12-14',
  institution: 'Nubank',
};
const OLD_PIX = { ...RENT_PIX, transactionId: 'old-pix', occurredOn: '2026-06-10' };
const MARKET_PURCHASE = {
  transactionId: 'carrefour',
  displayName: 'Carrefour',
  amountCents: 35000,
  occurredOn: '2026-12-12',
  institution: 'Mercado Pago',
};
const NETFLIX = aMonthlyEntry({
  id: 'netflix-2026-12',
  recurringExpenseId: 'netflix',
  name: 'Netflix',
  dueDate: '2026-12-20',
  expectedCents: 4490,
  card: NUBANK_CARD,
  awaitingCharge: true,
});
const NETFLIX_CHARGE = {
  transactionId: 'netflix-dec',
  displayName: 'NETFLIX.COM',
  amountCents: 4990,
  occurredOn: '2026-12-18',
  institution: 'Nubank',
};
const PROJECTED_RENT = aMonthlyEntry({
  id: null,
  dueDate: '2027-02-05',
  expectedCents: 195000,
  projected: true,
});

function renderPage(
  entriesByMonth: Record<string, MonthlyEntryResponse[]> = {
    '2026-12': [RENT, INTERNET, ENERGY, WATER],
  },
  path = '/transactions/bills',
) {
  const api = new FakeRecurringApi([], entriesByMonth);
  stubFetch(api.handle);
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <MonthlyBillsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return api;
}

function paragraphWithText(container: HTMLElement, text: string) {
  return within(container).getByText(
    (_, element) => element?.tagName === 'P' && element.textContent?.replace(/\s+/g, ' ') === text,
  );
}

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

describe('MonthlyBillsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('sums the month and counts the bills to settle', async () => {
    renderPage();

    await screen.findByText('Energia');
    expect(
      paragraphWithText(document.body, 'R$ 2.282,30 em 4 contas · 2 para acertar'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Contas do mês/ })).toHaveAccessibleName(
      /Há contas para acertar/,
    );
  });

  it('settles an estimated bill with the amount of the bill', async () => {
    const api = renderPage();
    const toSettle = await screen.findByRole('list', { name: 'Para acertar' });
    const energy = within(toSettle).getByRole('listitem', { name: 'Energia' });

    expect(energy).toHaveTextContent('Estimada · vence 20/12');
    expect(energy).toHaveTextContent('≈ R$ 230,00');
    await user().type(within(energy).getByLabelText('Valor da conta de dezembro'), '251,30');
    await user().click(within(energy).getByRole('button', { name: 'Acertar' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/monthly-entries/energy-2026-12/settle',
      body: { actualCents: 25130 },
    });
    const settled = await screen.findByRole('list', { name: 'Já definidas' });
    expect(await within(settled).findByRole('button', { name: /Energia/ })).toBeInTheDocument();
  });

  it('marks a fixed bill as paid', async () => {
    const api = renderPage();
    const toSettle = await screen.findByRole('list', { name: 'Para acertar' });
    const internet = within(toSettle).getByRole('listitem', { name: 'Internet' });

    expect(internet).toHaveTextContent('Fixa · venceu 15/12');
    await user().click(within(internet).getByRole('button', { name: 'Marcar como pago' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/monthly-entries/internet-2026-12/settle',
      body: {},
    });
  });

  it('lists the settled bills with what was paid', async () => {
    renderPage();
    const settled = await screen.findByRole('list', { name: 'Já definidas' });

    expect(within(settled).getByRole('button', { name: /Aluguel/ })).toHaveTextContent(
      'Fixa · venceu 05/12',
    );
    expect(within(settled).getByRole('button', { name: /Aluguel/ })).toHaveTextContent('Pago');
    const water = within(settled).getByRole('button', { name: /Água/ });
    expect(water).toHaveTextContent('Acertada · média era ≈ R$ 95,00');
    expect(water).toHaveTextContent('R$ 102,30');
  });

  it('changes the amount of a settled estimated bill or undoes it', async () => {
    const api = renderPage();
    const settled = await screen.findByRole('list', { name: 'Já definidas' });

    await user().click(within(settled).getByRole('button', { name: /Água/ }));
    const sheet = screen.getByRole('dialog', { name: 'Água · dezembro' });
    const amount = within(sheet).getByLabelText('Valor da conta');
    expect(amount).toHaveValue('102,30');
    await user().clear(amount);
    await user().type(amount, '99,90');
    await user().click(within(sheet).getByRole('button', { name: 'Salvar valor' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/monthly-entries/water-2026-12/settle',
      body: { actualCents: 9990 },
    });

    await user().click(within(settled).getByRole('button', { name: /Água/ }));
    await user().click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Desfazer acerto' }),
    );
    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/monthly-entries/water-2026-12/reopen',
      body: undefined,
    });
  });

  it('undoes the payment of a fixed bill', async () => {
    const api = renderPage();
    const settled = await screen.findByRole('list', { name: 'Já definidas' });

    await user().click(within(settled).getByRole('button', { name: /Aluguel/ }));
    const sheet = screen.getByRole('dialog', { name: 'Aluguel · dezembro' });
    expect(within(sheet).queryByLabelText('Valor da conta')).not.toBeInTheDocument();
    await user().click(within(sheet).getByRole('button', { name: 'Desfazer pagamento' }));

    expect(api.calls).toContainEqual({
      method: 'POST',
      path: '/api/monthly-entries/rent-2026-12/reopen',
      body: undefined,
    });
  });

  it('shows a future month as a read-only forecast', async () => {
    renderPage({ '2027-02': [PROJECTED_RENT] }, '/transactions/bills?month=2027-02');

    const forecast = await screen.findByRole('list', { name: 'Previstas' });
    expect(within(forecast).getByText('Aluguel')).toBeInTheDocument();
    expect(within(forecast).getByText('R$ 1.950,00')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Marcar como pago' })).not.toBeInTheDocument();
    expect(screen.getByText(/ainda podem mudar/)).toBeInTheDocument();
  });

  it('explains an empty month and links to the recurring expenses', async () => {
    renderPage({});

    expect(await screen.findByText('Nenhuma conta neste mês.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Gerenciar recorrentes ›' })).toHaveAttribute(
      'href',
      '/settings/recurring',
    );
  });

  describe('choosing the purchase that paid a bill', () => {
    async function openSheet(purchases: PaymentCandidateResponse[] = []) {
      const api = renderPage();
      api.paymentCandidates = { 'internet-2026-12': purchases };
      const toSettle = await screen.findByRole('list', { name: 'Para acertar' });
      const internet = within(toSettle).getByRole('listitem', { name: 'Internet' });
      await user().click(within(internet).getByRole('button', { name: 'Pago com uma compra…' }));
      const sheet = within(screen.getByRole('dialog', { name: 'Qual compra pagou Internet?' }));
      return { api, sheet };
    }

    type Sheet = Awaited<ReturnType<typeof openSheet>>['sheet'];
    const openFilter = (sheet: Sheet) => user().click(sheet.getByRole('button', { name: /Mudar/ }));
    const search = (sheet: Sheet) => user().click(sheet.getByRole('button', { name: 'Buscar' }));

    async function fill(field: HTMLElement, text: string) {
      await user().clear(field);
      await user().type(field, text);
    }

    it('starts a month around the bill, near its expected amount', async () => {
      const { sheet } = await openSheet([INTERNET_CHARGE, MARKET_PURCHASE, OLD_PIX]);

      expect(await sheet.findByRole('button', { name: /Vivo Fibra/ })).toHaveTextContent(
        'Nubank · 14/12',
      );
      expect(sheet.getByRole('button', { name: /Mudar/ })).toHaveTextContent('01/11 a 31/01');
      expect(sheet.getByRole('button', { name: /Mudar/ })).toHaveTextContent(
        'R$ 105,00 a R$ 195,00',
      );
      expect(sheet.queryByRole('button', { name: /Carrefour/ })).not.toBeInTheDocument();
      expect(sheet.queryByRole('button', { name: /Pix Imobiliária/ })).not.toBeInTheDocument();
    });

    it('pays the bill with the purchase chosen', async () => {
      const { api, sheet } = await openSheet([INTERNET_CHARGE]);

      await user().click(await sheet.findByRole('button', { name: /Vivo Fibra/ }));

      expect(api.calls).toContainEqual({
        method: 'PUT',
        path: '/api/monthly-entries/internet-2026-12/payment',
        body: { transactionId: 'vivo' },
      });
      const settled = await screen.findByRole('list', { name: 'Já definidas' });
      expect(await within(settled).findByRole('button', { name: /Internet/ })).toBeInTheDocument();
    });

    it('closes without changing the bill', async () => {
      const { api, sheet } = await openSheet([INTERNET_CHARGE]);

      await user().click(sheet.getByRole('button', { name: 'Fechar' }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(api.calls.filter((call) => call.method !== 'GET')).toEqual([]);
    });

    it('finds a purchase outside the first search once the filter reaches it', async () => {
      const { api, sheet } = await openSheet([INTERNET_CHARGE, OLD_PIX]);

      await openFilter(sheet);
      fireEvent.change(sheet.getByLabelText('De (data)'), { target: { value: '2026-06-01' } });
      await fill(sheet.getByLabelText('Até (valor)'), '2.000,00');
      await search(sheet);

      expect(sheet.queryByLabelText('De (data)')).not.toBeInTheDocument();
      expect(sheet.getByRole('button', { name: /Mudar/ })).toHaveTextContent(
        '01/06/2026 a 31/01/2027',
      );
      await user().click(await sheet.findByRole('button', { name: /Pix Imobiliária/ }));
      expect(api.calls).toContainEqual({
        method: 'PUT',
        path: '/api/monthly-entries/internet-2026-12/payment',
        body: { transactionId: 'old-pix' },
      });
    });

    it('looks for any amount when the amounts are cleared', async () => {
      const { sheet } = await openSheet([MARKET_PURCHASE]);

      await openFilter(sheet);
      await user().clear(sheet.getByLabelText('De (valor)'));
      await user().clear(sheet.getByLabelText('Até (valor)'));
      await search(sheet);

      expect(await sheet.findByRole('button', { name: /Carrefour/ })).toBeInTheDocument();
      expect(sheet.getByRole('button', { name: /Mudar/ })).toHaveTextContent('qualquer valor');
    });

    it('goes back to the first search', async () => {
      const { sheet } = await openSheet();
      await openFilter(sheet);
      await user().clear(sheet.getByLabelText('De (valor)'));
      await search(sheet);

      await openFilter(sheet);
      await user().click(sheet.getByRole('button', { name: 'Voltar ao padrão' }));

      expect(sheet.getByRole('button', { name: /Mudar/ })).toHaveTextContent(
        'R$ 105,00 a R$ 195,00',
      );
    });

    it.each([
      ['De (data)', '2027-02-01', 'A data inicial vem depois da final.'],
      ['De (data)', '', 'Informe as duas datas.'],
      ['De (valor)', '200,00', 'O valor mínimo é maior que o máximo.'],
      ['Até (valor)', 'abc', 'Informe um valor como 150,00.'],
    ])('does not search with "%s" as "%s"', async (label, value, message) => {
      const { sheet } = await openSheet();

      await openFilter(sheet);
      fireEvent.change(sheet.getByLabelText(label), { target: { value } });

      expect(sheet.getByText(message)).toBeInTheDocument();
      expect(sheet.getByRole('button', { name: 'Buscar' })).toBeDisabled();
    });

    it('suggests changing the filter when nothing is found', async () => {
      const { sheet } = await openSheet([MARKET_PURCHASE]);

      expect(
        await sheet.findByText(
          'Nenhuma compra com esse filtro. Mude o período ou o valor para procurar mais.',
        ),
      ).toBeInTheDocument();
    });
  });

  it('shows the purchase that paid a settled bill and removes the link', async () => {
    const api = renderPage({ '2026-12': [{ ...RENT, payment: RENT_PIX }] });
    const settled = await screen.findByRole('list', { name: 'Já definidas' });

    await user().click(within(settled).getByRole('button', { name: /Aluguel/ }));
    const sheet = screen.getByRole('dialog', { name: 'Aluguel · dezembro' });
    expect(within(sheet).getByText('Pix Imobiliária Lar')).toBeInTheDocument();
    expect(within(sheet).getByText('Nubank · 30/11 · R$ 1.800,00')).toBeInTheDocument();
    await user().click(within(sheet).getByRole('button', { name: 'Remover vínculo' }));

    expect(api.calls).toContainEqual({
      method: 'DELETE',
      path: '/api/monthly-entries/rent-2026-12/payment',
      body: undefined,
    });
  });

  it('links a purchase to a settled bill that has none', async () => {
    const api = renderPage();
    api.paymentCandidates = { 'rent-2026-12': [RENT_PIX] };
    const settled = await screen.findByRole('list', { name: 'Já definidas' });

    await user().click(within(settled).getByRole('button', { name: /Aluguel/ }));
    await user().click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Vincular compra' }),
    );
    const sheet = screen.getByRole('dialog', { name: 'Qual compra pagou Aluguel?' });
    await user().click(await within(sheet).findByRole('button', { name: /Pix Imobiliária Lar/ }));

    expect(api.calls).toContainEqual({
      method: 'PUT',
      path: '/api/monthly-entries/rent-2026-12/payment',
      body: { transactionId: 'rent-pix' },
    });
  });

  it('keeps the bills the card is still to charge apart, with nothing to settle', async () => {
    renderPage({ '2026-12': [NETFLIX] });

    const awaiting = await screen.findByRole('list', { name: 'Aguardando no cartão' });
    expect(within(awaiting).getByRole('button', { name: /Netflix/ })).toHaveTextContent(
      'Fixa · cai no Nubank em 20/12',
    );
    expect(screen.queryByRole('list', { name: 'Para acertar' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Contas do mês/ })).not.toHaveAccessibleName(
      /Há contas para acertar/,
    );
  });

  it('links by hand the charge of a bill waiting for the card', async () => {
    const api = renderPage({ '2026-12': [NETFLIX] });
    api.paymentCandidates = { 'netflix-2026-12': [NETFLIX_CHARGE] };
    const awaiting = await screen.findByRole('list', { name: 'Aguardando no cartão' });

    await user().click(within(awaiting).getByRole('button', { name: /Netflix/ }));
    const sheet = screen.getByRole('dialog', { name: 'Qual compra pagou Netflix?' });
    await user().click(await within(sheet).findByRole('button', { name: /NETFLIX.COM/ }));

    expect(api.calls).toContainEqual({
      method: 'PUT',
      path: '/api/monthly-entries/netflix-2026-12/payment',
      body: { transactionId: 'netflix-dec' },
    });
    expect(await screen.findByRole('list', { name: 'Já definidas' })).toHaveTextContent(
      'Fixa · caiu no Nubank em 18/12 · cadastrado R$ 44,90',
    );
  });

  it('asks to settle a bill the card did not charge in time', async () => {
    renderPage({ '2026-12': [{ ...NETFLIX, dueDate: '2026-12-05', awaitingCharge: false }] });

    const toSettle = await screen.findByRole('list', { name: 'Para acertar' });
    expect(within(toSettle).getByRole('listitem', { name: 'Netflix' })).toHaveTextContent(
      'Fixa · não caiu no Nubank em 05/12',
    );
  });
});
