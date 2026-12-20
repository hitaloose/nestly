import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { Money } from '../../../shared/domain/money';
import { RecurringExpense } from '../domain/recurring-expense';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

export interface AdjustRecurringValueInput {
  id: string;
  amountCents: number;
  effectiveFrom: string;
}

@Injectable()
export class AdjustRecurringValueUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly reader: RecurringExpenseReader,
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: AdjustRecurringValueInput): Promise<RecurringExpense> {
    const expense = await findRecurringExpenseOrFail(this.reader, input.id);
    expense.adjustValue(
      Money.fromCents(input.amountCents),
      YearMonth.parse(input.effectiveFrom),
      currentMonthOf(this.clock),
    );
    await this.writer.save(expense);
    return expense;
  }
}
