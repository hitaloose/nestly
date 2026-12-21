import {
  aForecastBill,
  aForecastMonth,
  anEmptyMonth,
  aProjectedMonth,
  someCards,
} from '../testing/forecast-builders';
import {
  compositionOf,
  describeComposition,
  formatAllChargeNames,
  formatBillDates,
  formatChargeNames,
  formatInstallmentsSummary,
  formatMonthBreakdown,
  formatRecurringCount,
  largestTotalOf,
  partsInUse,
  scaledCompositionOf,
  titlesOfBills,
  withoutInstallmentCounter,
} from './describe-forecast';

const NBSP = '\u00a0';

describe('formatMonthBreakdown', () => {
  it('names the cards, fixed and estimated parts in whole reais', () => {
    expect(formatMonthBreakdown(aForecastMonth())).toBe(
      'Cartões 1.641 · fixas 1.950 · estimadas 325',
    );
  });

  it('calls the cards installments when every bill is only projected', () => {
    expect(formatMonthBreakdown(aProjectedMonth())).toBe(
      'Parcelas 412 · fixas 1.950 · estimadas 325',
    );
  });

  it('leaves out the empty parts', () => {
    const month = aForecastMonth({
      cards: someCards({ totalCents: 0, bills: [] }),
      estimated: { totalCents: 0, names: [] },
    });

    expect(formatMonthBreakdown(month)).toBe('Fixas 1.950');
  });

  it('says when nothing is forecast', () => {
    expect(formatMonthBreakdown(anEmptyMonth('2027-05'))).toBe('Nada previsto');
  });
});

describe('formatChargeNames', () => {
  it('joins the names as a pt-BR list', () => {
    expect(formatChargeNames(['Aluguel'])).toBe('Aluguel');
    expect(formatChargeNames(['Aluguel', 'Internet'])).toBe('Aluguel e Internet');
    expect(formatChargeNames(['Aluguel', 'Internet', 'Condomínio'])).toBe(
      'Aluguel, Internet e Condomínio',
    );
  });

  it('counts the names past the third', () => {
    expect(formatChargeNames(['Aluguel', 'Internet', 'Condomínio', 'Escola', 'Academia'])).toBe(
      'Aluguel, Internet, Condomínio e mais 2',
    );
  });
});

describe('compositionOf', () => {
  it('splits the month total into the share of each part', () => {
    expect(compositionOf(aForecastMonth())).toEqual([
      { part: 'cards', label: 'cartões', percentage: 42 },
      { part: 'fixed', label: 'fixas', percentage: 50 },
      { part: 'estimated', label: 'estimadas', percentage: 8 },
    ]);
  });

  it('leaves out the empty parts and a month without anything', () => {
    const month = aForecastMonth({ estimated: { totalCents: 0, names: [] } });

    expect(compositionOf(month).map(({ part }) => part)).toEqual(['cards', 'fixed']);
    expect(compositionOf(anEmptyMonth('2027-05'))).toEqual([]);
  });
});

describe('describeComposition', () => {
  it('reads the shares out loud', () => {
    expect(describeComposition(compositionOf(aForecastMonth()))).toBe(
      'Composição: cartões 42%, fixas 50%, estimadas 8%',
    );
  });
});

describe('titlesOfBills', () => {
  it('names each bill by its bank', () => {
    const bills = [aForecastBill(), aForecastBill({ institution: 'Mercado Pago' })];

    expect(titlesOfBills(bills)).toEqual(['Fatura Nubank', 'Fatura Mercado Pago']);
  });

  it('adds the card name when a bank has more than one card', () => {
    const bills = [aForecastBill(), aForecastBill({ accountName: 'Nubank Virtual' })];

    expect(titlesOfBills(bills)).toEqual([
      'Fatura Nubank · Nubank Ultravioleta',
      'Fatura Nubank · Nubank Virtual',
    ]);
  });
});

describe('formatBillDates', () => {
  it('shows when the bill closes and is due', () => {
    expect(formatBillDates(aForecastBill())).toBe('Fecha 03/01 · vence 10/01');
  });

  it('shows only the due date when the closing day is unknown', () => {
    expect(formatBillDates(aForecastBill({ closingDate: null }))).toBe('Vence 10/01');
  });

  it('says when the card cycle is unknown', () => {
    expect(formatBillDates(aForecastBill({ closingDate: null, dueDate: null }))).toBe(
      'Datas ainda desconhecidas',
    );
  });
});

describe('formatAllChargeNames', () => {
  it('lists every name', () => {
    expect(formatAllChargeNames(['Aluguel', 'Internet', 'Condomínio', 'Escola'])).toBe(
      'Aluguel, Internet, Condomínio e Escola',
    );
  });
});

describe('largestTotalOf', () => {
  it('finds the most expensive month', () => {
    expect(largestTotalOf([aForecastMonth(), aProjectedMonth()])).toBe(391580);
  });

  it('is zero without months', () => {
    expect(largestTotalOf([])).toBe(0);
  });
});

describe('scaledCompositionOf', () => {
  const month = aForecastMonth({
    totalCents: 100000,
    cards: someCards({ totalCents: 60000, bills: [aForecastBill()] }),
    fixed: { totalCents: 40000, names: ['Aluguel'] },
    estimated: { totalCents: 0, names: [] },
  });

  it('fills the whole bar with the largest month', () => {
    expect(scaledCompositionOf(month, 100000)).toEqual([
      { part: 'cards', label: 'cartões', percentage: 60 },
      { part: 'fixed', label: 'fixas', percentage: 40 },
    ]);
  });

  it('shrinks a month by how much less it costs than the largest one', () => {
    expect(scaledCompositionOf(month, 200000)).toEqual([
      { part: 'cards', label: 'cartões', percentage: 30 },
      { part: 'fixed', label: 'fixas', percentage: 20 },
    ]);
  });

  it('draws nothing when no month costs anything', () => {
    expect(scaledCompositionOf(anEmptyMonth('2027-05'), 0)).toEqual([]);
  });
});

describe('partsInUse', () => {
  it('lists the parts some month has, in the bar order', () => {
    const noFixed = aProjectedMonth({ fixed: { totalCents: 0, names: [] } });
    const onlyFixed = aForecastMonth({
      cards: someCards({ totalCents: 0, bills: [] }),
      estimated: { totalCents: 0, names: [] },
    });

    expect(partsInUse([noFixed])).toEqual(['cards', 'estimated']);
    expect(partsInUse([onlyFixed, noFixed])).toEqual(['cards', 'fixed', 'estimated']);
    expect(partsInUse([anEmptyMonth('2027-05')])).toEqual([]);
  });
});

describe('formatInstallmentsSummary', () => {
  it('counts the installments and sums them', () => {
    expect(formatInstallmentsSummary(aForecastMonth().installments)).toBe(
      `2 parcelas · R$${NBSP}352,30`,
    );
  });

  it('uses the singular for one installment', () => {
    const [first] = aForecastMonth().installments;

    expect(formatInstallmentsSummary([first!])).toBe(`1 parcela · R$${NBSP}39,90`);
  });
});

describe('formatRecurringCount', () => {
  it('counts the bills', () => {
    expect(formatRecurringCount(1)).toBe('1 conta');
    expect(formatRecurringCount(24)).toBe('24 contas');
  });
});

describe('withoutInstallmentCounter', () => {
  it('drops the installment counter the bank puts at the end of the name', () => {
    expect(withoutInstallmentCounter('Airbnb * Hmrpx9m3e2 1/6')).toBe('Airbnb * Hmrpx9m3e2');
    expect(withoutInstallmentCounter('Fiorentin Baterias 3/4')).toBe('Fiorentin Baterias');
  });

  it('keeps a name without a counter', () => {
    expect(withoutInstallmentCounter('electrolux')).toBe('electrolux');
    expect(withoutInstallmentCounter('Loja 24/7 Centro')).toBe('Loja 24/7 Centro');
  });
});
