import { Controller, Get, Query } from '@nestjs/common';
import { MonthBudgetResponse, YearMonth } from '@nestly/shared';
import { GetMonthBudgetUseCase } from '../application/get-month-budget.use-case';
import { GetMonthBudgetQueryDto } from './dto/get-month-budget-query.dto';
import { toMonthBudgetResponse } from './month-budget.presenter';

@Controller('budget')
export class BudgetController {
  constructor(private readonly getMonthBudget: GetMonthBudgetUseCase) {}

  @Get()
  async get(@Query() query: GetMonthBudgetQueryDto): Promise<MonthBudgetResponse> {
    const month = YearMonth.parse(query.month);
    return toMonthBudgetResponse(month, await this.getMonthBudget.execute(month));
  }
}
