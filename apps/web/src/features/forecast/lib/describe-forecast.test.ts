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
  formatBillDates,
  formatChargeNames,
  formatMonthBreakdown,
  titlesOfBills,
} from './describe-forecast';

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
