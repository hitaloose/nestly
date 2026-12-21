import { Money } from '../../../shared/domain/money';
import { RecurringCardNotFoundError } from '../domain/recurring-errors';
import { aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import { NUBANK_CARD_ID, RecurringTestWorld } from '../testing/recurring-test-world';
import { PaymentPurchaseDetails } from './ports/payment-purchase.reader';
import { ListCardChargeOptionsUseCase } from './list-card-charge-options.use-case';

describe('ListCardChargeOptionsUseCase', () => {
  let world: RecurringTestWorld;

  beforeEach(() => {
    world = new RecurringTestWorld();
    world.addNubankCard();
  });

  const addCharge = (id: string, overrides: Partial<PaymentPurchaseDetails>) =>
    world.purchases.add(aPaymentPurchase({ id, accountId: NUBANK_CARD_ID, ...overrides }));
  const listIds = async () => {
    const options = await new ListCardChargeOptionsUseCase(
      world.cards,
      world.purchases,
      world.clock,
    ).execute(NUBANK_CARD_ID);
    return options.map((option) => option.id);
  };

  it('lists the latest purchase of each merchant, newest first', async () => {
    addCharge('netflix-nov', { displayName: 'NETFLIX.COM', occurredOn: '2026-11-10' });
    addCharge('netflix-dec', { displayName: 'Netflix.com', occurredOn: '2026-12-10' });
    addCharge('claude', { displayName: 'Anthropic Claude', occurredOn: '2026-12-15' });

    expect(await listIds()).toEqual(['claude', 'netflix-dec']);
  });

  it('looks at the current month and the three before it', async () => {
    addCharge('september', { displayName: 'Academia', occurredOn: '2026-09-01' });
    addCharge('august', { displayName: 'Spotify', occurredOn: '2026-08-31' });

    expect(await listIds()).toEqual(['september']);
  });

  it('leaves out other accounts, installments and refunds', async () => {
    addCharge('pix', {
      displayName: 'Pix',
      occurredOn: '2026-12-10',
      accountId: 'nubank-checking',
    });
    addCharge('installment', {
      displayName: 'Magalu',
      occurredOn: '2026-12-10',
      isInstallment: true,
    });
    addCharge('refund', {
      displayName: 'Amazon',
      occurredOn: '2026-12-10',
      amount: Money.fromCents(-100),
    });

    expect(await listIds()).toEqual([]);
  });

  it('answers not found for an unknown card', async () => {
    const list = new ListCardChargeOptionsUseCase(world.cards, world.purchases, world.clock);

    await expect(list.execute('unknown')).rejects.toThrow(RecurringCardNotFoundError);
  });
});
