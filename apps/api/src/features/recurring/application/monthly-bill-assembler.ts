import { Inject, Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { CategoriesById, categoryFrom, indexCategoriesById } from './categories-by-id';
import { MonthEntries } from './month-entries-provider';
import {
  PAYMENT_PURCHASE_READER,
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from './ports/payment-purchase.reader';
import { isAwaitingCharge } from '../domain/is-awaiting-charge';
import { CardContext, CardContextLoader } from './card-context-loader';
import { cardOf } from './card-of';
import { RecurringCard } from './ports/recurring-card.reader';

type PurchasesById = ReadonlyMap<string, PaymentPurchaseDetails>;

export interface MonthlyBill {
  entry: MonthlyEntry;
  expense: RecurringExpense;
  category: Category;
  /** YYYY-MM-DD */
  dueDate: string;
  projected: boolean;
  /** The purchase that paid this bill, if one was linked. */
  payment: PaymentPurchaseDetails | null;
  /** The card it is charged to, if any. */
  card: RecurringCard | null;
  /** Open, but only until the card is charged: nothing for the user to settle. */
  awaitingCharge: boolean;
}

interface BillLookups {
  expensesById: ReadonlyMap<string, RecurringExpense>;
  categories: CategoriesById;
  payments: PurchasesById;
  cardContext: CardContext;
}

/** Joins each monthly entry with its expense, category, due date and paying purchase. */
@Injectable()
export class MonthlyBillAssembler {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
    private readonly cardContext: CardContextLoader,
  ) {}

  async assemble(
    monthEntries: MonthEntries,
    expenses: readonly RecurringExpense[],
  ): Promise<MonthlyBill[]> {
    const lookups: BillLookups = {
      expensesById: new Map(expenses.map((expense) => [expense.id, expense])),
      categories: indexCategoriesById(await this.listCategories.execute()),
      payments: await this.findPaymentsOf(monthEntries.entries),
      cardContext: await this.cardContext.load(),
    };
    return monthEntries.entries.flatMap((entry) => toBill(entry, monthEntries.projected, lookups));
  }

  private async findPaymentsOf(entries: readonly MonthlyEntry[]): Promise<PurchasesById> {
    const paidIds = entries.flatMap((entry) =>
      entry.paidByTransactionId === null ? [] : [entry.paidByTransactionId],
    );
    if (paidIds.length === 0) {
      return new Map();
    }
    const purchases = await this.purchases.findByIds(paidIds);
    return new Map(purchases.map((purchase) => [purchase.id, purchase]));
  }
}

function toBill(entry: MonthlyEntry, projected: boolean, lookups: BillLookups): MonthlyBill[] {
  const expense = lookups.expensesById.get(entry.recurringExpenseId);
  if (!expense) {
    return [];
  }
  return [
    {
      entry,
      expense,
      category: categoryFrom(lookups.categories, expense.categoryId),
      dueDate: expense.dueDay.dueDateIn(entry.month),
      projected,
      payment: paymentOf(entry, lookups.payments),
      card: cardOf(expense, lookups.cardContext.cards),
      awaitingCharge: !projected && isAwaitingCharge({ entry, expense }, lookups.cardContext.today),
    },
  ];
}

function paymentOf(entry: MonthlyEntry, payments: PurchasesById): PaymentPurchaseDetails | null {
  if (entry.paidByTransactionId === null) {
    return null;
  }
  return payments.get(entry.paidByTransactionId) ?? null;
}
