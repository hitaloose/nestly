import { CalendarDate } from '../../../shared/domain/calendar-date';
import { aPurchase, importPurchases } from '../testing/import-purchases';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { ListPeriodTransactionsUseCase } from './list-period-transactions.use-case';

describe('ListPeriodTransactionsUseCase', () => {
  it('brings the transactions of the period with their account', async () => {
    const accounts = new InMemoryAccountRepository();
    const transactions = new InMemoryTransactionRepository();
    const imported = await importPurchases({ accounts, transactions }, [
      aPurchase({ pluggyTransactionId: 'pluggy-before', occurredOn: '2026-08-31' }),
      aPurchase({ pluggyTransactionId: 'pluggy-inside', occurredOn: '2026-09-15' }),
      aPurchase({ pluggyTransactionId: 'pluggy-after', occurredOn: '2026-12-01' }),
    ]);

    const found = await new ListPeriodTransactionsUseCase(transactions, accounts).execute(
      CalendarDate.parse('2026-09-01'),
      CalendarDate.parse('2026-11-30'),
    );

    expect(found.map((item) => item.transaction.id)).toEqual([imported.get('pluggy-inside')!.id]);
    expect(found[0]?.account.institution).toBe('Nubank');
  });
});
