import { AccountUpserter } from '../application/account-upserter';
import { IncomingTransaction } from '../application/import-transactions.command';
import { ImportTransactionsUseCase } from '../application/import-transactions.use-case';
import { Transaction } from '../domain/transaction';
import { InMemoryAccountRepository } from './in-memory-account.repository';
import { InMemoryTransactionRepository } from './in-memory-transaction.repository';

export const NUBANK_CARD_PLUGGY_ID = 'pluggy-nubank-card';

export function aPurchase(overrides: Partial<IncomingTransaction> = {}): IncomingTransaction {
  return {
    pluggyTransactionId: 'pluggy-ifood',
    pluggyAccountId: NUBANK_CARD_PLUGGY_ID,
    description: 'IFD*IFOOD',
    merchantName: 'iFood',
    amountCents: 6490,
    occurredOn: '2026-12-17',
    installment: null,
    pluggyStatus: 'pending',
    ...overrides,
  };
}

/** Imports purchases into a Nubank card the way a sync does, returning them by Pluggy id. */
export async function importPurchases(
  repositories: {
    accounts: InMemoryAccountRepository;
    transactions: InMemoryTransactionRepository;
  },
  purchases: readonly IncomingTransaction[],
): Promise<Map<string, Transaction>> {
  const { accounts, transactions } = repositories;
  await new ImportTransactionsUseCase(
    new AccountUpserter(accounts, accounts),
    transactions,
    transactions,
  ).execute({
    accounts: [
      {
        pluggyAccountId: NUBANK_CARD_PLUGGY_ID,
        institution: 'Nubank',
        kind: 'credit_card',
        name: 'Nubank Ultravioleta',
      },
    ],
    transactions: purchases,
  });
  const imported = await transactions.findByPluggyIds(
    purchases.map((purchase) => purchase.pluggyTransactionId),
  );
  return new Map(imported.map((transaction) => [transaction.pluggyTransactionId, transaction]));
}
