import type { ForecastResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import {
  aForecast,
  aForecastBill,
  aForecastMonth,
  anEmptyMonth,
  aProjectedMonth,
} from '../testing/forecast-builders';
import { FakeForecastApi } from '../testing/fake-forecast-api';
import { ForecastPage } from './ForecastPage';

const DESIGN_FORECAST = aForecast([
  aForecastMonth(),
  aProjectedMonth(),
  aProjectedMonth({ month: '2027-03', totalCents: 262700 }),
]);

function renderPage(forecast: ForecastResponse = DESIGN_FORECAST) {
  stubFetch(new FakeForecastApi(forecast).handle);
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MemoryRouter initialEntries={['/forecast']}>
        <ForecastPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function monthButton(name: RegExp) {
  return screen.getByRole('button', { name: new RegExp(`^${name.source}`) });
}

function barLength(bar: HTMLElement): number {
  return [...bar.children].reduce(
    (sum, segment) => sum + parseFloat((segment as HTMLElement).style.width),
    0,
  );
}

describe('ForecastPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the first month with its cards, fixed and estimated groups', async () => {
    renderPage();

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).toHaveTextContent('Orçamento planejado R$ 5.800');
    expect(january).toHaveTextContent('PrevistoR$ 3.915,80');
    expect(within(january).getByRole('img')).toHaveAccessibleName(
      'Composição: cartões 42%, fixas 50%, estimadas 8%',
    );
    const cards = within(january).getByRole('group', { name: 'Cartões' });
    expect(cards).toHaveTextContent(/^CartõesR\$ 1\.640,80/);
    expect(cards).toHaveTextContent('Fatura NubankFecha 03/01 · vence 10/01R$ 1.284,60');
    expect(cards).toHaveTextContent('Fatura Mercado PagoFecha 28/12 · vence 05/01R$ 356,20');
    expect(within(january).getByRole('group', { name: 'Fixas' })).toHaveTextContent(
      'FixasR$ 1.950,002 contasAluguel e Internet',
    );
    expect(within(january).getByRole('group', { name: 'Estimadas' })).toHaveTextContent(
      'Estimadas≈ R$ 325,002 contas, pela médiaEnergia e Água',
    );
  });

  it('keeps the installments folded until they are tapped', async () => {
    renderPage();
    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(
      within(january).queryByRole('list', { name: 'Parcelas nas faturas' }),
    ).not.toBeInTheDocument();

    await userEvent.click(
      within(january).getByRole('button', { name: /2 parcelas · R\$\s352,30/ }),
    );

    const installments = within(january).getByRole('list', { name: 'Parcelas nas faturas' });
    expect(installments).toHaveTextContent('Magazine Luiza · 4 de 10R$ 39,90');
    expect(installments).toHaveTextContent('Notebook · 6 de 12R$ 312,40');
  });

  it('names the installments without the counter the bank repeats', async () => {
    renderPage(
      aForecast([
        aForecastMonth({
          installments: [
            { displayName: 'Airbnb * Hmrpx9m3e2 1/6', number: 1, total: 6, amountCents: 3570 },
          ],
        }),
      ]),
    );

    await userEvent.click(await screen.findByRole('button', { name: /1 parcela/ }));

    expect(screen.getByRole('list', { name: 'Parcelas nas faturas' })).toHaveTextContent(
      'Airbnb * Hmrpx9m3e2 · 1 de 6',
    );
  });

  it('lists each estimated expense with its average when tapped', async () => {
    renderPage();
    const estimated = await screen.findByRole('group', { name: 'Estimadas' });
    expect(within(estimated).queryByRole('list')).not.toBeInTheDocument();

    await userEvent.click(within(estimated).getByRole('button', { name: /2 contas/ }));

    const charges = within(estimated).getByRole('list', { name: 'Contas estimadas' });
    expect(charges).toHaveTextContent('Energia≈ R$ 210,00');
    expect(charges).toHaveTextContent('Água≈ R$ 115,00');
  });

  it('lists each fixed expense with its value when tapped', async () => {
    renderPage();
    const fixed = await screen.findByRole('group', { name: 'Fixas' });

    await userEvent.click(within(fixed).getByRole('button', { name: /2 contas/ }));

    const charges = within(fixed).getByRole('list', { name: 'Contas fixas' });
    expect(charges).toHaveTextContent('AluguelR$ 1.800,00');
    expect(charges).toHaveTextContent('InternetR$ 150,00');
  });

  it('sums up a long group by its first names', async () => {
    const names = ['Youtube', 'Aluguel', 'Banho Caju', 'Energia', 'Água'];
    renderPage(
      aForecast([
        aForecastMonth({
          estimated: {
            totalCents: 32500,
            charges: names.map((name) => ({ name, amountCents: 6500 })),
          },
        }),
      ]),
    );

    expect(await screen.findByRole('group', { name: 'Estimadas' })).toHaveTextContent(
      '5 contas, pela médiaYoutube, Aluguel, Banho Caju e mais 2',
    );
  });

  it('takes from the cards what the recurring expenses already count', async () => {
    renderPage(
      aForecast([
        aForecastMonth({
          cards: {
            totalCents: 118460,
            bills: [aForecastBill({ totalCents: 128460 })],
            paidByRecurring: { totalCents: 9000, count: 2 },
            ignored: { totalCents: 1000, count: 1 },
          },
        }),
      ]),
    );

    const cards = await screen.findByRole('group', { name: 'Cartões' });
    expect(cards).toHaveTextContent(/^CartõesR\$ 1\.184,60/);
    expect(cards).toHaveTextContent('Fatura NubankFecha 03/01 · vence 10/01R$ 1.284,60');
    expect(cards).toHaveTextContent('Já contadas nas recorrentes2 compras no cartão− R$ 90,00');
    expect(cards).toHaveTextContent('Compras ignoradas1 compra no cartão− R$ 10,00');
  });

  it('hides the deductions when every purchase counts', async () => {
    renderPage();

    const cards = await screen.findByRole('group', { name: 'Cartões' });
    expect(cards).not.toHaveTextContent('Já contadas nas recorrentes');
    expect(cards).not.toHaveTextContent('Compras ignoradas');
  });

  it('sums up the closed months in a line', async () => {
    renderPage();

    const february = await screen.findByRole('button', { name: /^Fevereiro 2027/ });
    expect(february).toHaveAttribute('aria-expanded', 'false');
    expect(february).toHaveTextContent('Parcelas 412 · fixas 1.950 · estimadas 325');
    expect(february).toHaveTextContent('R$ 2.687');
  });

  it('draws each month bar as long as its share of the largest month', async () => {
    renderPage();

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    const february = monthButton(/Fevereiro 2027/);
    expect(barLength(within(january).getByRole('img'))).toBeCloseTo(100);
    expect(barLength(within(february).getByRole('img'))).toBeCloseTo((268700 / 391580) * 100);
  });

  it('explains the bar colors with the parts the months have', async () => {
    renderPage(
      aForecast([
        aProjectedMonth({ month: '2027-01', fixed: { totalCents: 0, charges: [] } }),
        aProjectedMonth({ fixed: { totalCents: 0, charges: [] } }),
      ]),
    );

    expect(await screen.findByRole('list', { name: 'Legenda' })).toHaveTextContent(
      'CartõesEstimadas',
    );
  });

  it('opens the month tapped and closes the one that was open', async () => {
    renderPage();
    await screen.findByRole('region', { name: 'Janeiro 2027' });

    await userEvent.click(monthButton(/Fevereiro 2027/));

    expect(screen.getByRole('region', { name: 'Fevereiro 2027' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Janeiro 2027' })).not.toBeInTheDocument();
    expect(monthButton(/Janeiro 2027/)).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the open month when its title is tapped', async () => {
    renderPage();
    await screen.findByRole('region', { name: 'Janeiro 2027' });

    await userEvent.click(monthButton(/Janeiro 2027/));

    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('hides what is missing from a month', async () => {
    renderPage(
      aForecast([
        aForecastMonth({
          plannedCents: null,
          estimated: { totalCents: 0, charges: [] },
          installments: [],
        }),
      ]),
    );

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).not.toHaveTextContent('Orçamento planejado');
    expect(within(january).queryByRole('group', { name: 'Estimadas' })).not.toBeInTheDocument();
    expect(within(january).queryByRole('button', { name: /parcela/ })).not.toBeInTheDocument();
  });

  it('says when nothing is forecast for a month', async () => {
    renderPage(aForecast([anEmptyMonth('2027-01')]));

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).toHaveTextContent('Nada previsto para este mês.');
    expect(within(january).queryByRole('img')).not.toBeInTheDocument();
    expect(within(january).queryByRole('group')).not.toBeInTheDocument();
  });
});
