import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../domain/calendar-date';
import { Installment } from '../domain/installment';
import { Transaction, TransactionFacts } from '../domain/transaction';
import { AccountWriter } from '../application/ports/account.writer';
import { TransactionReader } from '../application/ports/transaction.reader';
import { TransactionWriter } from '../application/ports/transaction.writer';
import { buildNubankCard, NUBANK_CARD_ID } from './account-repository.contract';

export type TransactionRepository = TransactionReader & TransactionWriter;

export interface TransactionRepositoryFixture {
  transactions: TransactionRepository;
  accounts: AccountWriter;
}

const IFOOD_ID = '5b3e4d6c-7f80-4192-acb3-d4e5f6071823';
const MAGALU_ID = '6c4f5e7d-8091-42a3-bdc4-e5f607182934';
const UBER_ID = '7d506f8e-91a2-43b4-ced5-f60718293a45';

function buildTransaction(id: string, occurredOn: string, facts: Partial<TransactionFacts> = {}) {
  return Transaction.create({
    id,
    pluggyTransactionId: `pluggy-${id}`,
    facts: {
      accountId: NUBANK_CARD_ID,
      description: 'COMPRA',
      merchantName: null,
      amount: Money.fromCents(1000),
      occurredOn: CalendarDate.parse(occurredOn),
      installment: null,
      pluggyStatus: 'pending',
      ...facts,
    },
  });
}

export function describeTransactionRepositoryContract(
  createFixture: () => Promise<TransactionRepositoryFixture>,
): void {
  let repository: TransactionRepository;

  beforeEach(async () => {
    const fixture = await createFixture();
    await fixture.accounts.saveMany([buildNubankCard()]);
    repository = fixture.transactions;
  });

  it('finds a saved transaction by Pluggy id with its whole state', async () => {
    const magalu = Transaction.restore({
      id: MAGALU_ID,
      pluggyTransactionId: 'pluggy-magalu',
      facts: {
        accountId: NUBANK_CARD_ID,
        description: 'MAGAZINELUIZA',
        merchantName: 'Magazine Luiza',
        amount: Money.fromCents(-3990),
        occurredOn: CalendarDate.parse('2026-12-16'),
        installment: Installment.create(3, 10),
        pluggyStatus: 'posted',
      },
      categoryId: null,
      classificationStatus: 'needs_review',
    });
    await repository.saveMany([magalu]);

    const [found] = await repository.findByPluggyIds(['pluggy-magalu']);

    expect(found?.id).toBe(MAGALU_ID);
    expect(found?.hasFacts(magalu.facts)).toBe(true);
    expect(found?.categoryId).toBeNull();
    expect(found?.classificationStatus).toBe('needs_review');
  });

  it('answers an empty list for unknown or no Pluggy ids', async () => {
    expect(await repository.findByPluggyIds(['pluggy-unknown'])).toEqual([]);
    expect(await repository.findByPluggyIds([])).toEqual([]);
  });

  it('finds only the transactions of the given month', async () => {
    await repository.saveMany([
      buildTransaction(IFOOD_ID, '2026-12-01'),
      buildTransaction(MAGALU_ID, '2026-12-31'),
      buildTransaction(UBER_ID, '2026-11-30'),
    ]);

    const found = await repository.findByMonth(YearMonth.parse('2026-12'));

    expect(found.map((transaction) => transaction.id).sort()).toEqual([IFOOD_ID, MAGALU_ID].sort());
  });

  it('updates a transaction saved again', async () => {
    const ifood = buildTransaction(IFOOD_ID, '2026-12-17');
    await repository.saveMany([ifood]);

    ifood.updateFacts({ ...ifood.facts, pluggyStatus: 'posted', amount: Money.fromCents(1200) });
    await repository.saveMany([ifood]);

    const [found] = await repository.findByPluggyIds([ifood.pluggyTransactionId]);
    expect(found?.facts.pluggyStatus).toBe('posted');
    expect(found?.facts.amount.cents).toBe(1200);
  });
}
