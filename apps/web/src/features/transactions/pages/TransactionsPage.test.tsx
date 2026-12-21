import type { TransactionResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch, type StubHandler } from '../../../test/stub-fetch';
import { FakeRecurringApi } from '../../recurring/testing/fake-recurring-api';
import { aMonthlyEntry } from '../../recurring/testing/recurring-builders';
import { FakeTransactionsApi } from '../testing/fake-transactions-api';
import { aTransaction } from '../testing/transaction-builders';
import { TransactionsPage } from './TransactionsPage';

// 17 dez 2026, 10:00 in São Paulo.
const NOW = new Date('2026-12-17T13:00:00.000Z');

const IFOOD = aTransaction({ displayName: 'iFood', amountCents: 6490, occurredOn: '2026-12-17' });
const SHELL = aTransaction({
  displayName: 'Posto Shell',
  amountCents: 10000,
  occurredOn: '2026-12-17',
  institution: 'Mercado Pago',
  accountKind: 'checking',
  category: { id: 'transport', name: 'Transporte', color: '#5B4B98' },
  classificationStatus: 'auto',
});
const MAGALU = aTransaction({
  displayName: 'Magazine Luiza',
  amountCents: 3990,
  occurredOn: '2026-12-16',
  installment: { number: 3, total: 10, purchasedOn: null },
  category: { id: 'shopping', name: 'Compras', color: '#7A5F17' },
  classificationStatus: 'auto',
});
const REFUND = aTransaction({
  displayName: 'Estorno Amazon',
  amountCents: -2000,
  occurredOn: '2026-12-02',
});
const NOVEMBER = aTransaction({
  displayName: 'Farmácia',
  amountCents: 4500,
  occurredOn: '2026-11-20',
});

const BILLS_PATHS = ['/api/monthly-entries', '/api/bill-payments'];

function renderPage(
  transactions: TransactionResponse[] = [IFOOD, SHELL, MAGALU, REFUND, NOVEMBER],
  path = '/transactions',
  bills = new FakeRecurringApi(),
) {
  const purchases = new FakeTransactionsApi(transactions);
  const handle: StubHandler = (request) =>
    BILLS_PATHS.some((prefix) => request.path.startsWith(prefix))
      ? bills.handle(request)
      : purchases.handle(request);
  stubFetch(handle);
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <TransactionsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function dayGroup(heading: string) {
  return screen.getByRole('region', { name: heading });
}

describe('TransactionsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the current month total and how many purchases it has', async () => {
    renderPage();

    expect(screen.getByText('Dez 2026')).toBeInTheDocument();
    expect(await screen.findByText(/em 4 compras/)).toHaveTextContent('R$ 184,80 em 4 compras');
  });

  it('groups the purchases by day, from the newest, with the day total', async () => {
    renderPage();

    const today = await screen.findByRole('region', { name: 'Hoje, 17 dez' });
    expect(within(today).getByText('R$ 164,90')).toBeInTheDocument();
    expect(within(dayGroup('Ontem, 16 dez')).getByText('Magazine Luiza')).toBeInTheDocument();
    expect(within(dayGroup('2 dez')).getByText('Estorno Amazon')).toBeInTheDocument();
  });

  it('describes each purchase with its category, installment and institution', async () => {
    renderPage();

    const ifood = (await screen.findByText('iFood')).closest('li')!;
    expect(within(ifood).getByText('Sem categoria · Nubank')).toBeInTheDocument();
    expect(within(ifood).getByText('R$ 64,90')).toBeInTheDocument();
    const magalu = screen.getByText('Magazine Luiza').closest('li')!;
    expect(within(magalu).getByText('Compras · Parcela 3 de 10 · Nubank')).toBeInTheDocument();
  });

  it('shows a refund as a negative amount', async () => {
    renderPage();

    const refund = (await screen.findByText('Estorno Amazon')).closest('li')!;
    expect(within(refund).getByText(/-R\$\s20,00/)).toBeInTheDocument();
  });

  it('filters by institution and updates the summary', async () => {
    renderPage();
    await screen.findByText('Posto Shell');

    await userEvent.click(screen.getByRole('button', { name: 'Mercado Pago' }));

    expect(screen.getByRole('button', { name: 'Mercado Pago' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.queryByText('iFood')).not.toBeInTheDocument();
    expect(screen.getByText('Posto Shell')).toBeInTheDocument();
    expect(screen.getByText(/em 1 compra$/)).toHaveTextContent('R$ 100,00 em 1 compra');

    await userEvent.click(screen.getByRole('button', { name: 'Todas' }));

    expect(screen.getByText('iFood')).toBeInTheDocument();
  });

  it('moves to the previous and next months', async () => {
    renderPage();
    await screen.findByText('iFood');

    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));

    expect(screen.getByText('Nov 2026')).toBeInTheDocument();
    expect(await screen.findByText('Farmácia')).toBeInTheDocument();
    expect(screen.queryByText('iFood')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));

    expect(await screen.findByText('iFood')).toBeInTheDocument();
  });

  it('opens the month given in the address', async () => {
    renderPage(undefined, '/transactions?month=2026-11');

    expect(screen.getByText('Nov 2026')).toBeInTheDocument();
    expect(await screen.findByText('Farmácia')).toBeInTheDocument();
  });

  it('tells when the month has no purchases', async () => {
    renderPage([]);

    expect(await screen.findByText('Nenhuma compra neste mês.')).toBeInTheDocument();
  });

  it('links to the month bills', () => {
    renderPage();

    expect(screen.getByRole('link', { name: 'Contas do mês' })).toHaveAttribute(
      'href',
      '/transactions/bills',
    );
    expect(screen.getByRole('link', { name: 'Compras' })).toHaveAttribute('aria-current', 'page');
  });

  it('marks the month bills tab when some bill is still open', async () => {
    renderPage(undefined, undefined, new FakeRecurringApi([], { '2026-12': [aMonthlyEntry()] }));

    expect(await screen.findByRole('link', { name: /Há contas para acertar/ })).toHaveAttribute(
      'href',
      '/transactions/bills',
    );
  });

  it('names the bill a purchase paid', async () => {
    const bills = new FakeRecurringApi();
    bills.billPayments = {
      '2026-12': [{ transactionId: MAGALU.id, monthlyEntryId: 'rent-2026-12', name: 'Aluguel' }],
    };
    renderPage(undefined, undefined, bills);

    const row = await screen.findByRole('button', { name: /Magazine Luiza/ });
    expect(await within(row).findByText(/Paga: Aluguel/)).toBeInTheDocument();
  });
});
