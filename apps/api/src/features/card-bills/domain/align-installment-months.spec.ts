import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { alignInstallmentMonths, DatedInstallment } from './align-installment-months';

const CLOSING_DAY = CalendarDate.parse('2026-11-27');

function shein(
  number: number,
  billMonth: string,
  overrides: Partial<DatedInstallment> = {},
): DatedInstallment {
  return {
    transactionId: `tx-shein-${number}`,
    accountId: 'account-1',
    merchantKey: 'shein',
    displayName: 'Shein',
    number,
    total: 4,
    amount: Money.fromCents(number === 1 ? 3142 : 3141),
    billMonth: YearMonth.parse(billMonth),
    purchasedOn: CLOSING_DAY,
    posted: false,
    ...overrides,
  };
}

function monthsOf(installments: readonly DatedInstallment[]): string[] {
  const months = alignInstallmentMonths(installments);
  return installments.map(({ transactionId }) => String(months.get(transactionId)));
}

describe('alignInstallmentMonths', () => {
  it('puts the installments of a purchase made on the closing day in consecutive months', () => {
    const forecast = [
      shein(1, '2027-01'),
      shein(2, '2027-01'),
      shein(3, '2027-02'),
      shein(4, '2027-04'),
    ];

    expect(monthsOf(forecast)).toEqual(['2027-01', '2027-02', '2027-03', '2027-04']);
  });

  it('keeps months that are already consecutive', () => {
    expect(monthsOf([shein(2, '2027-02'), shein(3, '2027-03')])).toEqual(['2027-02', '2027-03']);
  });

  it('counts from the lowest installment, whatever the order they come in', () => {
    expect(monthsOf([shein(3, '2027-02'), shein(1, '2027-01')])).toEqual(['2027-03', '2027-01']);
  });

  it('counts from the latest installment the bank posted', () => {
    const installments = [
      shein(1, '2027-01', { posted: true }),
      shein(2, '2027-03', { posted: true }),
      shein(3, '2027-03'),
    ];

    expect(monthsOf(installments)).toEqual(['2027-01', '2027-03', '2027-04']);
  });

  it('never moves an installment the bank posted', () => {
    const installments = [
      shein(1, '2027-01', { posted: true }),
      shein(2, '2027-01', { posted: true }),
    ];

    expect(monthsOf(installments)).toEqual(['2027-01', '2027-01']);
  });

  it('does not mix the installments of different purchases', () => {
    const otherPurchase = shein(2, '2027-05', {
      transactionId: 'tx-other',
      purchasedOn: CalendarDate.parse('2026-12-03'),
    });

    expect(monthsOf([shein(1, '2027-01'), otherPurchase])).toEqual(['2027-01', '2027-05']);
  });

  it('keeps the months of installments without the purchase date', () => {
    const undated = { purchasedOn: null };

    expect(monthsOf([shein(1, '2027-01', undated), shein(2, '2027-01', undated)])).toEqual([
      '2027-01',
      '2027-01',
    ]);
  });
});
