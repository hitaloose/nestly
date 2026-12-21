import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { RecurringKind, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { DueDay } from '../domain/due-day';
import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringName } from '../domain/recurring-name';
import { CardChargeAssigner, CardChargeChoice } from './card-charge-assigner';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

export interface CreateRecurringExpenseInput extends CardChargeChoice {
  name: string;
  kind: RecurringKind;
  categoryId: string;
  dueDay: number;
  startMonth: string;
  endMonth?: string | null;
  amountCents: number;
}

@Injectable()
export class CreateRecurringExpenseUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    private readonly getActiveCategory: GetActiveCategoryUseCase,
    private readonly cardCharge: CardChargeAssigner,
  ) {}

  async execute(input: CreateRecurringExpenseInput): Promise<RecurringExpense> {
    const expense = toNewExpense(input);
    await this.getActiveCategory.execute(input.categoryId);
    await this.cardCharge.assign(expense, input);
    await this.writer.save(expense);
    return expense;
  }
}

function toNewExpense(input: CreateRecurringExpenseInput): RecurringExpense {
  return RecurringExpense.create({
    id: randomUUID(),
    name: RecurringName.create(input.name),
    kind: input.kind,
    categoryId: input.categoryId,
    dueDay: DueDay.create(input.dueDay),
    startMonth: YearMonth.parse(input.startMonth),
    endMonth: input.endMonth ? YearMonth.parse(input.endMonth) : null,
    amount: Money.fromCents(input.amountCents),
  });
}
