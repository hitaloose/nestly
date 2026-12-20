import { YearMonth } from '@nestly/shared';
import { FakeClock } from '../../../shared/testing/fake-clock';
import { aPurchase, NUBANK_CARD_PLUGGY_ID } from '../../transactions/testing/import-purchases';
import { CardBillsTestWorld } from '../testing/card-bills-test-world';
import { GetMonthCardBillsUseCase } from './get-month-card-bills.use-case';

const NOW = new Date('2026-12-20T15:00:00.000Z');
const month = (value: string) => YearMonth.parse(value);

describe('GetMonthCardBillsUseCase', () => {
  let world: CardBillsTestWorld;
  let getMonthCardBills: GetMonthCardBillsUseCase;

  beforeEach(async () => {
    world = new CardBillsTestWorld();
    getMonthCardBills = world.getMonthCardBillsUseCase(new FakeClock(NOW));
    await world.importPurchases([
      aPurchase({ pluggyTransactionId: 'pluggy-ifood', occurredOn: '2026-12-17' }),
      aPurchase({
        pluggyTransactionId: 'pluggy-magalu-3',
        description: 'MAGAZINELUIZA',
        merchantName: 'Magazine Luiza',
        amountCents: 3990,
        occurredOn: '2026-12-10',
        installment: { number: 3, total: 10 },
      }),
    ]);
    await world.recordCardBillingUseCase().execute({
      cards: [
        {
          pluggyAccountId: NUBANK_CARD_PLUGGY_ID,
          billingCycle: { closeDate: '2026-12-27', dueDate: '2027-01-03' },
          bills: [],
          purchases: [
            { pluggyTransactionId: 'pluggy-ifood', billId: null, billForecastMonth: '2027-01' },
            { pluggyTransactionId: 'pluggy-magalu-3', billId: null, billForecastMonth: '2027-01' },
          ],
        },
      ],
    });
  });

  it('shows the open bill of each card with its account', async () => {
    const [january] = await getMonthCardBills.execute(month('2027-01'));

    expect(january?.account).toMatchObject({ institution: 'Nubank', name: 'Nubank Ultravioleta' });
    expect(january?.bill).toMatchObject({ status: 'open', projected: false });
    expect(january?.bill.total.cents).toBe(6490 + 3990);
    expect(january?.bill.dueDate?.value).toBe('2027-01-03');
  });

  it('projects the coming installments in the months ahead', async () => {
    const [february] = await getMonthCardBills.execute(month('2027-02'));

    expect(february?.bill).toMatchObject({ projected: true, billId: null });
    expect(february?.bill.installments).toEqual([
      expect.objectContaining({ displayName: 'Magazine Luiza', number: 4, projected: true }),
    ]);
  });

  it('shows no bill once the installments are over', async () => {
    expect(await getMonthCardBills.execute(month('2027-09'))).toEqual([]);
  });
});
