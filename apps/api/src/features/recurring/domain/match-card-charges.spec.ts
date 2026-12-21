import { Money } from '../../../shared/domain/money';
import { aCardCharge } from '../testing/in-memory-payment-purchase.reader';
import {
  aCardSubscription,
  aMonthlyEntry,
  EntryOverrides,
  ExpenseOverrides,
  NETFLIX_ID,
  NUBANK_CARD_ID,
} from '../testing/recurring-builders';
import { ChargeableEntry, matchCardCharges } from './match-card-charges';
import { CardPurchase } from './payment-purchase';

function chargeable(entry: EntryOverrides = {}, expense: ExpenseOverrides = {}): ChargeableEntry {
  return {
    entry: aMonthlyEntry({
      id: 'netflix-december',
      recurringExpenseId: NETFLIX_ID,
      expectedCents: 4490,
      ...entry,
    }),
    expense: aCardSubscription(expense),
  };
}

const cents = (value: number) => Money.fromCents(value);
const pairsOf = (entries: ChargeableEntry[], purchases: CardPurchase[]) =>
  matchCardCharges(entries, purchases).map(({ entry, purchase }) => [entry.id, purchase.id]);
const matches = (entry: ChargeableEntry, purchase: CardPurchase) =>
  pairsOf([entry], [purchase]).length === 1;

describe('matchCardCharges', () => {
  it('matches the charge the merchant made on the card', () => {
    expect(pairsOf([chargeable()], [aCardCharge()])).toEqual([['netflix-december', 'netflix-dec']]);
  });

  it('matches a merchant whose name the bank cut short', () => {
    expect(matches(chargeable(), aCardCharge({ displayName: 'NETFLIX' }))).toBe(true);
  });

  it.each([
    ['another merchant', { displayName: 'Spotify' }],
    ['another card', { accountId: 'other-card' }],
    ['an installment', { isInstallment: true }],
    ['a refund', { amount: cents(-4490) }],
  ])('leaves out a purchase of %s', (_reason, overrides) => {
    expect(matches(chargeable(), aCardCharge(overrides))).toBe(false);
  });

  it('accepts an amount up to 30% away from the expected one, either way', () => {
    const entry = () => chargeable({ expectedCents: 10000 });

    expect(matches(entry(), aCardCharge({ amount: cents(13000) }))).toBe(true);
    expect(matches(entry(), aCardCharge({ amount: cents(13001) }))).toBe(false);
    expect(matches(entry(), aCardCharge({ amount: cents(7000) }))).toBe(true);
    expect(matches(entry(), aCardCharge({ amount: cents(6999) }))).toBe(false);
  });

  it('accepts a charge up to 10 days away from the charge day, either way', () => {
    const entry = () => chargeable({}, { dueDay: 15 });

    expect(matches(entry(), aCardCharge({ occurredOn: '2026-12-25' }))).toBe(true);
    expect(matches(entry(), aCardCharge({ occurredOn: '2026-12-26' }))).toBe(false);
    expect(matches(entry(), aCardCharge({ occurredOn: '2026-12-05' }))).toBe(true);
    expect(matches(entry(), aCardCharge({ occurredOn: '2026-12-04' }))).toBe(false);
  });

  it('gives a charge made on the eve of the month to the bill due on the 1st', () => {
    const november = chargeable({ id: 'november', month: '2026-11' }, { dueDay: 1 });
    const december = chargeable({ id: 'december' }, { dueDay: 1 });

    expect(pairsOf([november, december], [aCardCharge({ occurredOn: '2026-11-30' })])).toEqual([
      ['december', 'netflix-dec'],
    ]);
  });

  it('tells two subscriptions of the same merchant apart by the amount', () => {
    const apple = { accountId: NUBANK_CARD_ID, merchantName: 'Apple.com/Bill' };
    const music = chargeable({ id: 'music', expectedCents: 2190 }, { cardCharge: apple });
    const cloud = chargeable({ id: 'cloud', expectedCents: 1990 }, { cardCharge: apple });
    const charge = (id: string, value: number) =>
      aCardCharge({ id, displayName: 'Apple.com/Bill', amount: cents(value) });

    expect(pairsOf([music, cloud], [charge('a', 1990), charge('b', 2190)])).toEqual(
      expect.arrayContaining([
        ['music', 'b'],
        ['cloud', 'a'],
      ]),
    );
  });

  it('pays one bill with the closest of two charges of the same amount', () => {
    const late = aCardCharge({ id: 'late', occurredOn: '2026-12-14' });
    const onTime = aCardCharge({ id: 'on-time', occurredOn: '2026-12-11' });

    expect(pairsOf([chargeable()], [late, onTime])).toEqual([['netflix-december', 'on-time']]);
  });

  it('matches a bill marked as paid by hand, which would count twice otherwise', () => {
    expect(matches(chargeable({ actualCents: 4490 }), aCardCharge())).toBe(true);
  });

  it('leaves alone a bill already linked, or unlinked by the user', () => {
    expect(matches(chargeable({ paidByTransactionId: 'other' }), aCardCharge())).toBe(false);
    expect(matches(chargeable({ autoLinkBlocked: true }), aCardCharge())).toBe(false);
  });

  it('matches nothing while the merchant or the card is unknown', () => {
    const unknownMerchant = { accountId: NUBANK_CARD_ID, merchantName: null };

    expect(matches(chargeable({}, { cardCharge: unknownMerchant }), aCardCharge())).toBe(false);
    expect(matches(chargeable({}, { cardCharge: undefined }), aCardCharge())).toBe(false);
  });
});
