import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { GetMonthBudgetUseCase } from '../../../budget/application/get-month-budget.use-case';
import { PlannedBudgetReader } from '../../application/ports/planned-budget.reader';

/** Reads the planned budget through the use case the budget feature exports, as Orçamento shows it. */
@Injectable()
export class BudgetPlannedReader implements PlannedBudgetReader {
  constructor(private readonly getMonthBudget: GetMonthBudgetUseCase) {}

  async plannedIn(month: YearMonth): Promise<Money | null> {
    const budget = await this.getMonthBudget.execute(month);
    return budget.limited.length === 0 ? null : budget.planned;
  }
}
