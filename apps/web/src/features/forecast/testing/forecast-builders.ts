import type {
  ForecastCardBillResponse,
  ForecastCardsResponse,
  ForecastMonthResponse,
  ForecastResponse,
} from '@nestly/shared';

export function aForecastBill(
  overrides: Partial<ForecastCardBillResponse> = {},
): ForecastCardBillResponse {
  return {
    institution: 'Nubank',
    accountName: 'Nubank Ultravioleta',
    closingDate: '2027-01-03',
    dueDate: '2027-01-10',
    totalCents: 128460,
    projected: false,
    ...overrides,
  };
}

/** Card bills with nothing to deduct. */
export function someCards(
  cards: Pick<ForecastCardsResponse, 'totalCents' | 'bills'>,
): ForecastCardsResponse {
  return {
    paidByRecurring: { totalCents: 0, count: 0 },
    ignored: { totalCents: 0, count: 0 },
    ...cards,
  };
}

/** January 2027 as the design shows it. */
export function aForecastMonth(
  overrides: Partial<ForecastMonthResponse> = {},
): ForecastMonthResponse {
  return {
    month: '2027-01',
    totalCents: 391580,
    plannedCents: 580000,
    cards: someCards({
      totalCents: 164080,
      bills: [
        aForecastBill(),
        aForecastBill({
          institution: 'Mercado Pago',
          accountName: 'Cartão Mercado Pago',
          closingDate: '2026-12-28',
          dueDate: '2027-01-05',
          totalCents: 35620,
        }),
      ],
    }),
    fixed: { totalCents: 195000, names: ['Aluguel', 'Internet'] },
    estimated: { totalCents: 32500, names: ['Energia', 'Água'] },
    installments: [
      { displayName: 'Magazine Luiza', number: 4, total: 10, amountCents: 3990 },
      { displayName: 'Notebook', number: 6, total: 12, amountCents: 31240 },
    ],
    ...overrides,
  };
}

/** A later month where the cards only hold projected installments. */
export function aProjectedMonth(
  overrides: Partial<ForecastMonthResponse> = {},
): ForecastMonthResponse {
  return aForecastMonth({
    month: '2027-02',
    totalCents: 268700,
    cards: someCards({
      totalCents: 41200,
      bills: [aForecastBill({ totalCents: 41200, projected: true })],
    }),
    ...overrides,
  });
}

export function anEmptyMonth(month: string): ForecastMonthResponse {
  return {
    month,
    totalCents: 0,
    plannedCents: null,
    cards: someCards({ totalCents: 0, bills: [] }),
    fixed: { totalCents: 0, names: [] },
    estimated: { totalCents: 0, names: [] },
    installments: [],
  };
}

export function aForecast(months: ForecastMonthResponse[]): ForecastResponse {
  return { months };
}
