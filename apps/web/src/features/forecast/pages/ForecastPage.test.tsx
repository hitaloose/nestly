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
  return screen.getByRole('button', { name });
}

describe('ForecastPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the first month with its bills, recurring expenses and installments', async () => {
    renderPage();

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).toHaveTextContent('Orçamento planejado R$ 5.800');
    expect(january).toHaveTextContent('PrevistoR$ 3.915,80');
    expect(within(january).getByRole('img')).toHaveAccessibleName(
      'Composição: cartões 42%, fixas 50%, estimadas 8%',
    );
    const lines = within(january).getByRole('list', { name: 'Composição do mês' });
    expect(lines).toHaveTextContent('Fatura NubankFecha 03/01 · vence 10/01R$ 1.284,60');
    expect(lines).toHaveTextContent('Fatura Mercado PagoFecha 28/12 · vence 05/01R$ 356,20');
    expect(lines).toHaveTextContent('FixasAluguel e InternetR$ 1.950,00');
    expect(lines).toHaveTextContent('EstimadasEnergia e Água, pela média≈ R$ 325,00');
    const installments = within(january).getByRole('list', { name: 'Parcelas nas faturas' });
    expect(installments).toHaveTextContent('Magazine Luiza · 4 de 10R$ 39,90');
    expect(installments).toHaveTextContent('Notebook · 6 de 12R$ 312,40');
  });

  it('shows the whole bill and what the recurring expenses already count', async () => {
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

    const lines = await screen.findByRole('list', { name: 'Composição do mês' });
    expect(lines).toHaveTextContent('Fatura NubankFecha 03/01 · vence 10/01R$ 1.284,60');
    expect(lines).toHaveTextContent('Já nas recorrentes2 compras no cartão− R$ 90,00');
    expect(lines).toHaveTextContent('Compras ignoradas1 compra no cartão− R$ 10,00');
  });

  it('hides the deductions when every purchase counts', async () => {
    renderPage();

    const lines = await screen.findByRole('list', { name: 'Composição do mês' });
    expect(lines).not.toHaveTextContent('Já nas recorrentes');
    expect(lines).not.toHaveTextContent('Compras ignoradas');
  });

  it('sums up the closed months in a line', async () => {
    renderPage();

    const february = await screen.findByRole('button', { name: /Fevereiro 2027/ });
    expect(february).toHaveAttribute('aria-expanded', 'false');
    expect(february).toHaveTextContent('Parcelas 412 · fixas 1.950 · estimadas 325');
    expect(february).toHaveTextContent('R$ 2.687');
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
          estimated: { totalCents: 0, names: [] },
          installments: [],
        }),
      ]),
    );

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).not.toHaveTextContent('Orçamento planejado');
    expect(january).not.toHaveTextContent('Estimadas');
    expect(
      within(january).queryByRole('list', { name: 'Parcelas nas faturas' }),
    ).not.toBeInTheDocument();
  });

  it('says when nothing is forecast for a month', async () => {
    renderPage(aForecast([anEmptyMonth('2027-01')]));

    const january = await screen.findByRole('region', { name: 'Janeiro 2027' });
    expect(january).toHaveTextContent('Nada previsto para este mês.');
    expect(within(january).queryByRole('img')).not.toBeInTheDocument();
  });
});
