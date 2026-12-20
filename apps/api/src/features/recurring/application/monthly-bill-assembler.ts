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
}

interface BillLookups {
  expensesById: ReadonlyMap<string, RecurringExpense>;
  categories: CategoriesById;
  payments: PurchasesById;
}

/** Joins each monthly entry with its expense, category, due date and paying purchase. */
@Injectable()
export class MonthlyBillAssembler {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
  ) {}

  async assemble(
    monthEntries: MonthEntries,
    expenses: readonly RecurringExpense[],
  ): Promise<MonthlyBill[]> {
    const lookups: BillLookups = {
      expensesById: new Map(expenses.map((expense) => [expense.id, expense])),
      categories: indexCategoriesById(await this.listCategories.execute()),
      payments: await this.findPaymentsOf(monthEntries.entries),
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
    },
  ];
}

function paymentOf(entry: MonthlyEntry, payments: PurchasesById): PaymentPurchaseDetails | null {
  if (entry.paidByTransactionId === null) {
    return null;
  }
  return payments.get(entry.paidByTransactionId) ?? null;
}
