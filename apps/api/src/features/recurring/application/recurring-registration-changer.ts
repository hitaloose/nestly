import { Injectable } from '@nestjs/common';
import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { DueDay } from '../domain/due-day';
import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringName } from '../domain/recurring-name';
import { CardChargeAssigner, CardChargeChoice } from './card-charge-assigner';

/** What may change in a registration; a field left out stays as it is. */
export interface RecurringRegistrationChanges extends CardChargeChoice {
  name?: string;
  categoryId?: string;
  dueDay?: number;
}

/** Applies the changes to an expense, checking the category and the card they point at. */
@Injectable()
export class RecurringRegistrationChanger {
  constructor(
    private readonly getActiveCategory: GetActiveCategoryUseCase,
    private readonly cardCharge: CardChargeAssigner,
  ) {}

  async apply(expense: RecurringExpense, changes: RecurringRegistrationChanges): Promise<void> {
    applyOwnFields(expense, changes);
    if (changes.categoryId !== undefined) {
      await this.getActiveCategory.execute(changes.categoryId);
      expense.changeCategory(changes.categoryId);
    }
    await this.cardCharge.assign(expense, changes);
  }
}

function applyOwnFields(expense: RecurringExpense, changes: RecurringRegistrationChanges): void {
  if (changes.name !== undefined) {
    expense.rename(RecurringName.create(changes.name));
  }
  if (changes.dueDay !== undefined) {
    expense.changeDueDay(DueDay.create(changes.dueDay));
  }
}
