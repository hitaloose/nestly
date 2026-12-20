import { YearMonth } from '@nestly/shared';
import { aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
} from '../testing/recurring-builders';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { ListBillPaymentsUseCase } from './list-bill-payments.use-case';
import { ListMonthBillPaymentsUseCase } from './list-month-bill-payments.use-case';

describe('bill payments', () => {
  let world: RecurringTestWorld;
  let listBillPayments: ListBillPaymentsUseCase;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(
      aMonthlyEntry({ id: 'rent-december', actualCents: 180000, paidByTransactionId: 'rent-pix' }),
    );
    await world.entries.save(
      aMonthlyEntry({
        id: 'energy-december',
        recurringExpenseId: ENERGY_ID,
        actualCents: 25130,
        paidByTransactionId: 'energy-boleto',
      }),
    );
    listBillPayments = new ListBillPaymentsUseCase(world.entries, world.expenses);
  });

  it('tells which of the purchases paid a bill, and which bill', async () => {
    const payments = await listBillPayments.execute(['rent-pix', 'ifood']);

    expect(payments).toEqual([
      { transactionId: 'rent-pix', monthlyEntryId: 'rent-december', name: 'Aluguel' },
    ]);
  });

  it('tells which purchases of a month paid a bill', async () => {
    world.purchases.add(aPaymentPurchase({ id: 'rent-pix', occurredOn: '2026-11-30' }));
    world.purchases.add(aPaymentPurchase({ id: 'energy-boleto', occurredOn: '2026-12-20' }));

    const payments = await new ListMonthBillPaymentsUseCase(
      world.purchases,
      listBillPayments,
    ).execute(YearMonth.parse('2026-11'));

    expect(payments.map((payment) => payment.name)).toEqual(['Aluguel']);
  });
});
