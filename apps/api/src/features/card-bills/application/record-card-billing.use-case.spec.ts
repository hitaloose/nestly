import { aPurchase, NUBANK_CARD_PLUGGY_ID } from '../../transactions/testing/import-purchases';
import { CardBillsTestWorld } from '../testing/card-bills-test-world';
import { CardBillingInput, IncomingBill } from './record-card-billing.command';
import { RecordCardBillingUseCase } from './record-card-billing.use-case';

const NUBANK_CYCLE = { closeDate: '2026-12-27', dueDate: '2027-01-03' };

const DECEMBER_BILL: IncomingBill = {
  pluggyBillId: 'pluggy-bill-dec',
  dueDate: '2026-12-03',
  closingDate: '2026-11-26',
  totalCents: 128460,
  paidCents: 128460,
};

function card(overrides: Partial<CardBillingInput> = {}): CardBillingInput {
  return {
    pluggyAccountId: NUBANK_CARD_PLUGGY_ID,
    billingCycle: NUBANK_CYCLE,
    bills: [],
    purchases: [],
    ...overrides,
  };
}

const IFOOD = aPurchase({ pluggyTransactionId: 'pluggy-ifood', occurredOn: '2026-12-17' });
const MAGALU_3 = aPurchase({
  pluggyTransactionId: 'pluggy-magalu-3',
  description: 'MAGAZINELUIZA',
  merchantName: 'Magazine Luiza',
  amountCents: 3990,
  occurredOn: '2026-11-20',
  installment: { number: 3, total: 10 },
});

describe('RecordCardBillingUseCase', () => {
  let world: CardBillsTestWorld;
  let recordCardBilling: RecordCardBillingUseCase;
  let accountId: string;

  beforeEach(async () => {
    world = new CardBillsTestWorld();
    recordCardBilling = world.recordCardBillingUseCase();
    const imported = await world.importPurchases([IFOOD, MAGALU_3]);
    accountId = imported.get('pluggy-ifood')!.facts.accountId;
  });

  async function billsByMonth() {
    const bills = await world.bills.findByAccountId(accountId);
    return new Map(bills.map((bill) => [bill.month.toString(), bill]));
  }

  async function transactionIdsIn(month: string): Promise<string[]> {
    const bill = (await billsByMonth()).get(month);
    const assignments = await world.assignments.findByBillIds(bill ? [bill.id] : []);
    const ids = assignments.map((assignment) => assignment.transactionId);
    const transactions = await world.transactions.findByIds(ids);
    return transactions.map((transaction) => transaction.pluggyTransactionId).sort();
  }

  it('saves the card cycle', async () => {
    await recordCardBilling.execute({ cards: [card()] });

    expect((await world.cycles.findAll()).get(accountId)?.toProps()).toEqual({
      closingDay: 27,
      dueDay: 3,
      monthsFromClosingToDue: 1,
    });
  });

  it('keeps the known cycle when the bank sends none', async () => {
    await recordCardBilling.execute({ cards: [card()] });

    await recordCardBilling.execute({ cards: [card({ billingCycle: null })] });

    expect((await world.cycles.findAll()).get(accountId)?.toProps().closingDay).toBe(27);
  });

  it('keeps the known cycle when the bank sends an impossible one', async () => {
    await recordCardBilling.execute({ cards: [card()] });

    await recordCardBilling.execute({
      cards: [card({ billingCycle: { closeDate: '2026-12-27', dueDate: '2026-12-01' } })],
    });

    expect((await world.cycles.findAll()).get(accountId)?.toProps().closingDay).toBe(27);
  });

  it('takes the cycle from the latest closed bill when the card has none', async () => {
    const november: IncomingBill = {
      ...DECEMBER_BILL,
      pluggyBillId: 'pluggy-bill-nov',
      dueDate: '2026-11-04',
      closingDate: '2026-10-28',
    };
    await recordCardBilling.execute({
      cards: [card({ billingCycle: null, bills: [DECEMBER_BILL, november] })],
    });

    expect((await world.cycles.findAll()).get(accountId)?.toProps()).toEqual({
      closingDay: 26,
      dueDay: 3,
      monthsFromClosingToDue: 1,
    });
  });

  it('dates the open bills by the cycle taken from a closed bill', async () => {
    await recordCardBilling.execute({
      cards: [
        card({
          billingCycle: null,
          bills: [DECEMBER_BILL],
          purchases: [
            { pluggyTransactionId: 'pluggy-ifood', billId: null, billForecastMonth: '2027-01' },
          ],
        }),
      ],
    });

    const january = (await billsByMonth()).get('2027-01');
    expect(january?.closingDate?.value).toBe('2026-12-26');
    expect(january?.dueDate?.value).toBe('2027-01-03');
  });

  it('keeps the known cycle when no closed bill tells the closing date', async () => {
    await recordCardBilling.execute({ cards: [card()] });

    await recordCardBilling.execute({
      cards: [card({ billingCycle: null, bills: [{ ...DECEMBER_BILL, closingDate: null }] })],
    });

    expect((await world.cycles.findAll()).get(accountId)?.toProps().closingDay).toBe(27);
  });

  it('opens the bill of a pending purchase in its forecast month', async () => {
    await recordCardBilling.execute({
      cards: [
        card({
          purchases: [
            { pluggyTransactionId: 'pluggy-ifood', billId: null, billForecastMonth: '2027-02' },
          ],
        }),
      ],
    });

    const february = (await billsByMonth()).get('2027-02');
    expect(february?.isConfirmed).toBe(false);
    expect(february?.dueDate?.value).toBe('2027-02-03');
    expect(await transactionIdsIn('2027-02')).toEqual(['pluggy-ifood']);
  });

  it('places a purchase by the card cycle when the bank has no forecast', async () => {
    await recordCardBilling.execute({
      cards: [
        card({
          purchases: [
            { pluggyTransactionId: 'pluggy-ifood', billId: null, billForecastMonth: null },
          ],
        }),
      ],
    });

    expect(await transactionIdsIn('2027-01')).toEqual(['pluggy-ifood']);
  });

  it('confirms the bills the bank closed and places their purchases there', async () => {
    await recordCardBilling.execute({
      cards: [
        card({
          bills: [DECEMBER_BILL],
          purchases: [
            {
              pluggyTransactionId: 'pluggy-magalu-3',
              billId: 'pluggy-bill-dec',
              billForecastMonth: null,
            },
          ],
        }),
      ],
    });

    const december = (await billsByMonth()).get('2026-12');
    expect(december?.isConfirmed).toBe(true);
    expect(december?.total?.cents).toBe(128460);
    expect(await transactionIdsIn('2026-12')).toEqual(['pluggy-magalu-3']);
  });

  it('moves a purchase to the real bill once the bank posts it', async () => {
    const pending = {
      pluggyTransactionId: 'pluggy-ifood',
      billId: null,
      billForecastMonth: '2027-01',
    };
    await recordCardBilling.execute({ cards: [card({ purchases: [pending] })] });

    await recordCardBilling.execute({
      cards: [
        card({
          bills: [DECEMBER_BILL],
          purchases: [{ ...pending, billId: 'pluggy-bill-dec' }],
        }),
      ],
    });

    expect(await transactionIdsIn('2027-01')).toEqual([]);
    expect(await transactionIdsIn('2026-12')).toEqual(['pluggy-ifood']);
  });

  it('groups the installments of a purchase in a plan', async () => {
    await recordCardBilling.execute({
      cards: [
        card({
          bills: [DECEMBER_BILL],
          purchases: [
            {
              pluggyTransactionId: 'pluggy-magalu-3',
              billId: 'pluggy-bill-dec',
              billForecastMonth: null,
            },
          ],
        }),
      ],
    });

    const [plan] = await world.plans.findByAccountId(accountId);
    expect(plan?.firstMonth.toString()).toBe('2026-10');
    expect(plan?.transactionIds).toHaveLength(1);
  });

  describe('when a purchase made on the closing day comes with a wrong forecast', () => {
    // The bank's forecast puts two installments in January and none in March.
    const FORECASTS = ['2027-01', '2027-01', '2027-02', '2027-04'];
    const JANUARY_BILL: IncomingBill = {
      ...DECEMBER_BILL,
      pluggyBillId: 'pluggy-bill-jan',
      dueDate: '2027-01-03',
      closingDate: '2026-12-27',
    };

    const shein = (number: number, amountCents: number, occurredOn: string) =>
      aPurchase({
        pluggyTransactionId: `pluggy-shein-${number}`,
        description: `Shein *Shein.Com ${number}/4`,
        merchantName: null,
        amountCents,
        occurredOn,
        installment: { number, total: 4, purchasedOn: '2026-11-27' },
      });

    const pendingInstallments = () =>
      FORECASTS.map((billForecastMonth, index) => ({
        pluggyTransactionId: `pluggy-shein-${index + 1}`,
        billId: null as string | null,
        billForecastMonth,
      }));

    async function expectOneInstallmentPerMonth(): Promise<void> {
      expect(await transactionIdsIn('2027-01')).toEqual(['pluggy-shein-1']);
      expect(await transactionIdsIn('2027-02')).toEqual(['pluggy-shein-2']);
      expect(await transactionIdsIn('2027-03')).toEqual(['pluggy-shein-3']);
      expect(await transactionIdsIn('2027-04')).toEqual(['pluggy-shein-4']);
    }

    beforeEach(async () => {
      await world.importPurchases([
        shein(1, 3142, '2026-11-27'),
        shein(2, 3141, '2026-12-27'),
        shein(3, 3141, '2027-01-27'),
        shein(4, 3141, '2027-02-27'),
      ]);
    });

    it('keeps every installment in one plan, projecting none', async () => {
      await recordCardBilling.execute({ cards: [card({ purchases: pendingInstallments() })] });

      const plans = await world.plans.findByAccountId(accountId);
      const sheinPlans = plans.filter((plan) => plan.toProps().totalInstallments === 4);
      expect(sheinPlans).toHaveLength(1);
      expect(sheinPlans[0]?.transactionIds).toHaveLength(4);
    });

    it('places one installment in each month', async () => {
      await recordCardBilling.execute({ cards: [card({ purchases: pendingInstallments() })] });

      await expectOneInstallmentPerMonth();
    });

    it('moves the installments an earlier sync left in the wrong bill', async () => {
      const [, second] = pendingInstallments();
      await recordCardBilling.execute({ cards: [card({ purchases: [second!] })] });
      expect(await transactionIdsIn('2027-01')).toEqual(['pluggy-shein-2']);

      await recordCardBilling.execute({ cards: [card({ purchases: pendingInstallments() })] });

      await expectOneInstallmentPerMonth();
    });

    it('counts from the installment the bank posted', async () => {
      const [first, ...others] = pendingInstallments();
      const posted = { ...first!, billId: 'pluggy-bill-jan', billForecastMonth: null };

      await recordCardBilling.execute({
        cards: [card({ bills: [JANUARY_BILL], purchases: [posted, ...others] })],
      });

      await expectOneInstallmentPerMonth();
    });
  });

  it('never duplicates bills or plans when the same data comes twice', async () => {
    const input = card({
      bills: [DECEMBER_BILL],
      purchases: [
        {
          pluggyTransactionId: 'pluggy-magalu-3',
          billId: 'pluggy-bill-dec',
          billForecastMonth: null,
        },
        { pluggyTransactionId: 'pluggy-ifood', billId: null, billForecastMonth: '2027-01' },
      ],
    });

    await recordCardBilling.execute({ cards: [input] });
    await recordCardBilling.execute({ cards: [input] });

    expect(await world.bills.findByAccountId(accountId)).toHaveLength(2);
    expect(await world.plans.findByAccountId(accountId)).toHaveLength(1);
  });

  it('ignores a card the app does not know', async () => {
    await recordCardBilling.execute({
      cards: [card({ pluggyAccountId: 'pluggy-unknown', bills: [DECEMBER_BILL] })],
    });

    expect(await world.bills.findByAccountId(accountId)).toEqual([]);
  });
});
