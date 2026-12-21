import { Money } from '../../../shared/domain/money';
import { Transaction } from '../domain/transaction';
import { aBankDetails } from '../testing/bank-details';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import {
  ImportTransactionsCommand,
  ImportTransactionsResult,
  IncomingTransaction,
} from './import-transactions.command';
import { AccountUpserter } from './account-upserter';
import { ImportTransactionsUseCase } from './import-transactions.use-case';
import { UnknownPluggyAccountError } from '../domain/transaction-errors';

const NUBANK_CARD = {
  pluggyAccountId: 'pluggy-nubank-card',
  institution: 'Nubank',
  kind: 'credit_card' as const,
  name: 'Nubank Ultravioleta',
};

const IFOOD: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-ifood',
  pluggyAccountId: 'pluggy-nubank-card',
  description: 'IFD*IFOOD',
  merchantName: 'iFood',
  amountCents: 6490,
  occurredOn: '2026-12-17',
  installment: null,
  pluggyStatus: 'pending',
};

const MAGALU: IncomingTransaction = {
  ...IFOOD,
  pluggyTransactionId: 'pluggy-magalu',
  description: 'MAGAZINELUIZA',
  merchantName: null,
  amountCents: 3990,
  installment: { number: 3, total: 10 },
};

function countsOf({ createdIds, updated }: ImportTransactionsResult) {
  return { created: createdIds.length, updated };
}

function commandWith(...transactions: IncomingTransaction[]): ImportTransactionsCommand {
  return { accounts: [NUBANK_CARD], transactions };
}

describe('ImportTransactionsUseCase', () => {
  let accounts: InMemoryAccountRepository;
  let transactions: InMemoryTransactionRepository;
  let importTransactions: ImportTransactionsUseCase;

  beforeEach(() => {
    accounts = new InMemoryAccountRepository();
    transactions = new InMemoryTransactionRepository();
    importTransactions = new ImportTransactionsUseCase(
      new AccountUpserter(accounts, accounts),
      transactions,
      transactions,
    );
  });

  async function findByPluggyId(pluggyTransactionId: string): Promise<Transaction | undefined> {
    const [found] = await transactions.findByPluggyIds([pluggyTransactionId]);
    return found;
  }

  it('creates new transactions unclassified, linked to their account', async () => {
    const result = await importTransactions.execute(commandWith(IFOOD, MAGALU));

    expect(countsOf(result)).toEqual({ created: 2, updated: 0 });
    const [account] = await accounts.findByPluggyIds(['pluggy-nubank-card']);
    const magalu = await findByPluggyId('pluggy-magalu');
    expect(magalu?.facts.accountId).toBe(account?.id);
    expect(magalu?.facts.installment?.number).toBe(3);
    expect(magalu?.classificationStatus).toBe('unclassified');
  });

  it('returns the ids of the transactions it created', async () => {
    const result = await importTransactions.execute(commandWith(IFOOD, MAGALU));

    const created = await transactions.findByPluggyIds(['pluggy-ifood', 'pluggy-magalu']);
    expect([...result.createdIds].sort()).toEqual(created.map(({ id }) => id).sort());
  });

  it('never duplicates a transaction imported twice', async () => {
    await importTransactions.execute(commandWith(IFOOD));

    const result = await importTransactions.execute(commandWith(IFOOD));

    expect(countsOf(result)).toEqual({ created: 0, updated: 0 });
    expect(await transactions.findByPluggyIds(['pluggy-ifood'])).toHaveLength(1);
  });

  it('updates the facts of a known transaction and keeps its classification', async () => {
    await importTransactions.execute(commandWith(IFOOD));
    const stored = await findByPluggyId('pluggy-ifood');
    await transactions.saveMany([
      Transaction.restore({
        id: stored!.id,
        pluggyTransactionId: stored!.pluggyTransactionId,
        facts: stored!.facts,
        categoryId: 'category-restaurants',
        classificationStatus: 'manual',
        suggestedCategoryIds: [],
        spending: 'counted',
      }),
    ]);

    const result = await importTransactions.execute(
      commandWith({ ...IFOOD, pluggyStatus: 'posted', amountCents: 6990 }),
    );

    expect(countsOf(result)).toEqual({ created: 0, updated: 1 });
    const updated = await findByPluggyId('pluggy-ifood');
    expect(updated?.facts.pluggyStatus).toBe('posted');
    expect(updated?.facts.amount.equals(Money.fromCents(6990))).toBe(true);
    expect(updated?.categoryId).toBe('category-restaurants');
    expect(updated?.classificationStatus).toBe('manual');
  });

  it('adds the details of a purchase stored without them, keeping its classification', async () => {
    await importTransactions.execute(commandWith(IFOOD));
    const stored = await findByPluggyId('pluggy-ifood');
    stored!.categorizeManually('category-restaurants');
    await transactions.saveMany([stored!]);

    const result = await importTransactions.execute(
      commandWith({ ...IFOOD, details: aBankDetails() }),
    );

    expect(countsOf(result)).toEqual({ created: 0, updated: 1 });
    const updated = await findByPluggyId('pluggy-ifood');
    expect(updated?.facts.details).toEqual(aBankDetails());
    expect(updated?.categoryId).toBe('category-restaurants');
    expect(updated?.classificationStatus).toBe('manual');
  });

  describe('when a purchase comes back with another Pluggy id', () => {
    const REAPPEARED: IncomingTransaction = {
      ...MAGALU,
      pluggyTransactionId: 'pluggy-magalu-reappeared',
      pluggyStatus: 'posted',
    };

    async function importMagaluCategorizedManually(): Promise<Transaction> {
      await importTransactions.execute(commandWith(MAGALU));
      const stored = await findByPluggyId('pluggy-magalu');
      stored!.categorizeManually('category-shopping');
      await transactions.saveMany([stored!]);
      return stored!;
    }

    it('moves the stored purchase to the new id, keeping its classification', async () => {
      const stored = await importMagaluCategorizedManually();

      const result = await importTransactions.execute(commandWith(REAPPEARED));

      expect(countsOf(result)).toEqual({ created: 0, updated: 1 });
      expect(await findByPluggyId('pluggy-magalu')).toBeUndefined();
      const moved = await findByPluggyId('pluggy-magalu-reappeared');
      expect(moved?.id).toBe(stored.id);
      expect(moved?.facts.pluggyStatus).toBe('posted');
      expect(moved?.categoryId).toBe('category-shopping');
      expect(moved?.classificationStatus).toBe('manual');
    });

    it('creates a twin purchase when the stored one still came in the same sync', async () => {
      await importMagaluCategorizedManually();

      const result = await importTransactions.execute(commandWith(MAGALU, REAPPEARED));

      expect(countsOf(result)).toEqual({ created: 1, updated: 0 });
      expect(await findByPluggyId('pluggy-magalu')).toBeDefined();
      expect((await findByPluggyId('pluggy-magalu-reappeared'))?.classificationStatus).toBe(
        'unclassified',
      );
    });

    it('moves each stored purchase to only one newcomer', async () => {
      await importMagaluCategorizedManually();
      const twin = { ...REAPPEARED, pluggyTransactionId: 'pluggy-magalu-twin' };

      const result = await importTransactions.execute(commandWith(REAPPEARED, twin));

      expect(countsOf(result)).toEqual({ created: 1, updated: 1 });
      expect((await findByPluggyId('pluggy-magalu-reappeared'))?.classificationStatus).toBe(
        'manual',
      );
      expect((await findByPluggyId('pluggy-magalu-twin'))?.classificationStatus).toBe(
        'unclassified',
      );
    });
  });

  it('keeps one account per Pluggy account and refreshes its details', async () => {
    await importTransactions.execute(commandWith(IFOOD));

    await importTransactions.execute({
      accounts: [{ ...NUBANK_CARD, name: 'Cartão Nubank' }],
      transactions: [MAGALU],
    });

    const found = await accounts.findByPluggyIds(['pluggy-nubank-card']);
    expect(found).toHaveLength(1);
    expect(found[0]?.name).toBe('Cartão Nubank');
  });

  it('rejects a transaction whose account was not sent', async () => {
    await expect(
      importTransactions.execute({ accounts: [], transactions: [IFOOD] }),
    ).rejects.toThrow(UnknownPluggyAccountError);
  });
});
