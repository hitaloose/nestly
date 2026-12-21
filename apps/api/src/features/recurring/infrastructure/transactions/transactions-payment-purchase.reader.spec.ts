import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { ListCategoriesUseCase } from '../../../categories/application/list-categories.use-case';
import { InMemoryCategoryRepository } from '../../../categories/testing/in-memory-category.repository';
import { ListMonthTransactionsUseCase } from '../../../transactions/application/list-month-transactions.use-case';
import { ListPeriodTransactionsUseCase } from '../../../transactions/application/list-period-transactions.use-case';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import { InMemoryAccountRepository } from '../../../transactions/testing/in-memory-account.repository';
import { aPurchase, importPurchases } from '../../../transactions/testing/import-purchases';
import { InMemoryTransactionRepository } from '../../../transactions/testing/in-memory-transaction.repository';
import { TransactionsPaymentPurchaseReader } from './transactions-payment-purchase.reader';

describe('TransactionsPaymentPurchaseReader', () => {
  let reader: TransactionsPaymentPurchaseReader;
  let ids: Map<string, string>;
  let transactions: InMemoryTransactionRepository;

  beforeEach(async () => {
    const accounts = new InMemoryAccountRepository();
    transactions = new InMemoryTransactionRepository();
    const imported = await importPurchases({ accounts, transactions }, [
      aPurchase({
        pluggyTransactionId: 'pluggy-rent-pix',
        merchantName: null,
        description: 'Pix Imobiliária Lar',
        amountCents: 180000,
        occurredOn: '2026-11-30',
      }),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood', occurredOn: '2026-12-17' }),
      aPurchase({ pluggyTransactionId: 'pluggy-october', occurredOn: '2026-10-02' }),
    ]);
    ids = new Map([...imported].map(([pluggyId, transaction]) => [pluggyId, transaction.id]));
    reader = new TransactionsPaymentPurchaseReader(
      new ListTransactionsByIdsUseCase(transactions, accounts),
      new ListMonthTransactionsUseCase(
        transactions,
        accounts,
        new ListCategoriesUseCase(new InMemoryCategoryRepository()),
      ),
      new ListPeriodTransactionsUseCase(transactions, accounts),
    );
  });

  it('describes a purchase with its display name, amount, date and bank', async () => {
    const [rentPix] = await reader.findByIds([ids.get('pluggy-rent-pix')!]);

    expect(rentPix).toMatchObject({
      displayName: 'Pix Imobiliária Lar',
      occurredOn: '2026-11-30',
      institution: 'Nubank',
      accountId: expect.any(String),
      isInstallment: false,
    });
    expect(rentPix?.amount.cents).toBe(180000);
  });

  it('finds the purchases of some months', async () => {
    const found = await reader.findInMonths([
      YearMonth.parse('2026-11'),
      YearMonth.parse('2026-12'),
    ]);

    expect(found.map((purchase) => purchase.id).sort()).toEqual(
      [ids.get('pluggy-rent-pix'), ids.get('pluggy-ifood')].sort(),
    );
  });

  it('leaves the ignored purchases out of the months', async () => {
    const ifood = (await transactions.findByIds([ids.get('pluggy-ifood')!]))[0]!;
    ifood.ignore();
    await transactions.saveMany([ifood]);

    const found = await reader.findInMonths([YearMonth.parse('2026-12')]);

    expect(found.map((purchase) => purchase.id)).not.toContain(ids.get('pluggy-ifood'));
  });

  it('finds the purchases of a period, without the ignored ones', async () => {
    const rentPix = (await transactions.findByIds([ids.get('pluggy-rent-pix')!]))[0]!;
    rentPix.ignore();
    await transactions.saveMany([rentPix]);

    const found = await reader.findInPeriod(
      CalendarDate.parse('2026-10-02'),
      CalendarDate.parse('2026-12-17'),
    );

    expect(found.map((purchase) => purchase.id).sort()).toEqual(
      [ids.get('pluggy-october'), ids.get('pluggy-ifood')].sort(),
    );
  });
});
