import { ListAccountsByIdsUseCase } from '../../../transactions/application/list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from '../../../transactions/application/list-accounts-by-pluggy-ids.use-case';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import { ListTransactionsByPluggyIdsUseCase } from '../../../transactions/application/list-transactions-by-pluggy-ids.use-case';
import { InMemoryAccountRepository } from '../../../transactions/testing/in-memory-account.repository';
import {
  aPurchase,
  importPurchases,
  NUBANK_CARD_PLUGGY_ID,
} from '../../../transactions/testing/import-purchases';
import { InMemoryTransactionRepository } from '../../../transactions/testing/in-memory-transaction.repository';
import {
  TransactionsCardAccountReader,
  TransactionsCardPurchaseReader,
} from './transactions-card-readers';

describe('transactions card readers', () => {
  let accounts: InMemoryAccountRepository;
  let transactions: InMemoryTransactionRepository;
  let magaluId: string;

  beforeEach(async () => {
    accounts = new InMemoryAccountRepository();
    transactions = new InMemoryTransactionRepository();
    const imported = await importPurchases({ accounts, transactions }, [
      aPurchase({
        pluggyTransactionId: 'pluggy-magalu',
        description: 'MAGAZINELUIZA',
        merchantName: 'Magazine Luiza',
        amountCents: 3990,
        occurredOn: '2026-12-16',
        installment: { number: 3, total: 10 },
      }),
    ]);
    magaluId = imported.get('pluggy-magalu')!.id;
  });

  it('describes a card purchase by id or by Pluggy id', async () => {
    const reader = new TransactionsCardPurchaseReader(
      new ListTransactionsByIdsUseCase(transactions, accounts),
      new ListTransactionsByPluggyIdsUseCase(transactions, accounts),
    );

    const [byId] = await reader.findByIds([magaluId]);
    const [byPluggyId] = await reader.findByPluggyIds(['pluggy-magalu']);

    expect(byPluggyId).toEqual(byId);
    expect(byId).toMatchObject({
      id: magaluId,
      pluggyTransactionId: 'pluggy-magalu',
      isOnCreditCard: true,
      displayName: 'Magazine Luiza',
      merchantKey: 'magazine luiza',
      installment: { number: 3, total: 10 },
    });
    expect(byId?.amount.cents).toBe(3990);
    expect(byId?.occurredOn.value).toBe('2026-12-16');
  });

  it('describes an account by id or by Pluggy id', async () => {
    const reader = new TransactionsCardAccountReader(
      new ListAccountsByIdsUseCase(accounts),
      new ListAccountsByPluggyIdsUseCase(accounts),
    );

    const [byPluggyId] = await reader.findByPluggyIds([NUBANK_CARD_PLUGGY_ID]);
    const [byId] = await reader.findByIds([byPluggyId!.id]);

    expect(byId).toEqual(byPluggyId);
    expect(byId).toMatchObject({ institution: 'Nubank', name: 'Nubank Ultravioleta' });
  });
});
