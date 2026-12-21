import { Inject, Injectable } from '@nestjs/common';
import { payEntryWithPurchase } from '../domain/pay-entry-with-purchase';
import { CardPurchase } from '../domain/payment-purchase';
import { RecurringExpense } from '../domain/recurring-expense';
import { EntryWithExpense } from './entry-with-expense-loader';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';
import { RecurringExpenseSaver } from './recurring-expense-saver';

/** Pays a bill with the purchase the user chose, which also teaches who charges the card. */
@Injectable()
export class EntryPaymentRecorder {
  constructor(
    @Inject(MONTHLY_ENTRY_WRITER) private readonly entries: MonthlyEntryWriter,
    private readonly expenses: RecurringExpenseSaver,
  ) {}

  async record({ entry, expense }: EntryWithExpense, purchase: CardPurchase): Promise<void> {
    payEntryWithPurchase(entry, expense, purchase);
    await this.entries.save(entry);
    await this.learnMerchant(expense, purchase);
  }

  private async learnMerchant(expense: RecurringExpense, purchase: CardPurchase): Promise<void> {
    if (purchase.accountId !== expense.cardCharge?.accountId) {
      return;
    }
    expense.learnChargeMerchant(purchase.displayName);
    await this.expenses.save(expense);
  }
}
