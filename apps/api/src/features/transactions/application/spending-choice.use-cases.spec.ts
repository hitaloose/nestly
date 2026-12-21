import { TransactionNotFoundError } from '../domain/transaction-errors';
import { aPurchase, importPurchases } from '../testing/import-purchases';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { CountTransactionAgainUseCase } from './count-transaction-again.use-case';
import { IgnoreBillPaymentsUseCase } from './ignore-bill-payments.use-case';
import { IgnoreTransactionUseCase } from './ignore-transaction.use-case';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('spending choice use cases', () => {
  let transactions: InMemoryTransactionRepository;
  let ifoodId: string;

  beforeEach(async () => {
    transactions = new InMemoryTransactionRepository();
    const imported = await importPurchases(
      { accounts: new InMemoryAccountRepository(), transactions },
      [aPurchase()],
    );
    ifoodId = [...imported.values()][0]!.id;
  });

  async function isIgnored(): Promise<boolean | undefined> {
    return (await transactions.findById(ifoodId))?.ignored;
  }

  it('ignores a purchase in the spending', async () => {
    await new IgnoreTransactionUseCase(transactions, transactions).execute(ifoodId);

    expect(await isIgnored()).toBe(true);
  });

  it('counts an ignored purchase again', async () => {
    await new IgnoreTransactionUseCase(transactions, transactions).execute(ifoodId);

    await new CountTransactionAgainUseCase(transactions, transactions).execute(ifoodId);

    expect(await isIgnored()).toBe(false);
  });

  it.each([
    ['ignore', () => new IgnoreTransactionUseCase(transactions, transactions)],
    ['count again', () => new CountTransactionAgainUseCase(transactions, transactions)],
  ])('fails to %s an unknown purchase', async (_action, useCase) => {
    await expect(useCase().execute(UNKNOWN_ID)).rejects.toThrow(TransactionNotFoundError);
  });

  it('ignores the stored purchases recognized as card bill payments', async () => {
    const ignoreBillPayments = new IgnoreBillPaymentsUseCase(transactions, transactions);

    await ignoreBillPayments.execute(['pluggy-ifood', 'pluggy-unknown']);

    expect(await isIgnored()).toBe(true);
  });

  it('leaves counted the bill payment the user chose to count', async () => {
    const ignoreBillPayments = new IgnoreBillPaymentsUseCase(transactions, transactions);
    await ignoreBillPayments.execute(['pluggy-ifood']);
    await new CountTransactionAgainUseCase(transactions, transactions).execute(ifoodId);

    await ignoreBillPayments.execute(['pluggy-ifood']);

    expect(await isIgnored()).toBe(false);
  });
});
