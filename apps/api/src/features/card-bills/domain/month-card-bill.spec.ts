import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { BillingCycle } from './billing-cycle';
import { CardBill } from './card-bill';
import { ProjectedInstallment } from './installment-plan';
import { BillPurchase, buildMonthCardBill, MonthCardBillSource } from './month-card-bill';

const month = (value: string) => YearMonth.parse(value);
const date = (value: string) => CalendarDate.parse(value);
const NUBANK_CYCLE = BillingCycle.fromDates(date('2026-12-27'), date('2027-01-03'));
const TODAY = date('2026-12-20');

const IFOOD: BillPurchase = {
  id: 'purchase-ifood',
  displayName: 'iFood',
  amount: Money.fromCents(6490),
  installment: null,
  ignored: false,
};
const MAGALU_4: BillPurchase = {
  id: 'purchase-magalu-4',
  displayName: 'Magazine Luiza',
  amount: Money.fromCents(3990),
  installment: { number: 4, total: 10 },
  ignored: false,
};
const NOTEBOOK_6: ProjectedInstallment = {
  planId: 'plan-notebook',
  displayName: 'Notebook',
  number: 6,
  total: 12,
  amount: Money.fromCents(31240),
};

function januaryBill(): CardBill {
  return CardBill.open({
    id: 'bill-jan',
    accountId: 'account-1',
    month: month('2027-01'),
    cycle: NUBANK_CYCLE,
  });
}

function source(overrides: Partial<MonthCardBillSource> = {}): MonthCardBillSource {
  return {
    accountId: 'account-1',
    month: month('2027-01'),
    today: TODAY,
    bill: januaryBill(),
    cycle: NUBANK_CYCLE,
    purchases: [IFOOD, MAGALU_4],
    projectedInstallments: [NOTEBOOK_6],
    ...overrides,
  };
}

describe('buildMonthCardBill', () => {
  it('shows an open bill with its purchases and the installments still to come', () => {
    const bill = buildMonthCardBill(source());

    expect(bill).toMatchObject({
      billId: 'bill-jan',
      status: 'open',
      confirmed: false,
      projected: false,
    });
    expect(bill?.closingDate?.value).toBe('2026-12-27');
    expect(bill?.total.cents).toBe(6490 + 3990 + 31240);
    expect(bill?.installments).toEqual([
      {
        displayName: 'Magazine Luiza',
        number: 4,
        total: 10,
        amount: Money.fromCents(3990),
        projected: false,
      },
      {
        displayName: 'Notebook',
        number: 6,
        total: 12,
        amount: Money.fromCents(31240),
        projected: true,
      },
    ]);
  });

  it('shows a closed bill with the bank total and its real installments only', () => {
    const closed = januaryBill();
    closed.confirm({
      pluggyBillId: 'pluggy-bill-jan',
      dueDate: date('2027-01-03'),
      closingDate: null,
      total: Money.fromCents(50000),
      paid: Money.zero(),
    });

    const bill = buildMonthCardBill(source({ bill: closed }));

    expect(bill?.status).toBe('closed');
    expect(bill?.total.cents).toBe(50000);
    expect(bill?.installments.map((installment) => installment.displayName)).toEqual([
      'Magazine Luiza',
    ]);
  });

  it('lists the purchases charged in a stored bill', () => {
    const bill = buildMonthCardBill(source());

    expect(bill?.purchases).toEqual([
      { transactionId: 'purchase-ifood', amount: Money.fromCents(6490), ignored: false },
      { transactionId: 'purchase-magalu-4', amount: Money.fromCents(3990), ignored: false },
    ]);
  });

  it('projects a future bill made only of installments, dated by the cycle', () => {
    const bill = buildMonthCardBill(source({ month: month('2027-03'), bill: null, purchases: [] }));

    expect(bill).toMatchObject({ billId: null, projected: true, status: 'open' });
    expect(bill?.dueDate?.value).toBe('2027-03-03');
    expect(bill?.total.cents).toBe(31240);
    expect(bill?.purchases).toEqual([]);
  });

  it('projects a bill without dates when the cycle is unknown', () => {
    const bill = buildMonthCardBill(
      source({ month: month('2027-03'), bill: null, cycle: null, purchases: [] }),
    );

    expect(bill?.closingDate).toBeNull();
    expect(bill?.dueDate).toBeNull();
  });

  it('shows no bill for a month without bill or installments', () => {
    expect(
      buildMonthCardBill(source({ bill: null, purchases: [], projectedInstallments: [] })),
    ).toBeNull();
  });

  it('never projects a bill for a past month', () => {
    expect(
      buildMonthCardBill(source({ month: month('2026-11'), bill: null, purchases: [] })),
    ).toBeNull();
  });
});
