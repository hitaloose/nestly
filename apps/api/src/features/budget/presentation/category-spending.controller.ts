import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { CategorySpendingResponse, YearMonth } from '@nestly/shared';
import { GetCategorySpendingUseCase } from '../application/get-category-spending.use-case';
import { toCategorySpendingResponse } from './category-spending.presenter';
import { GetMonthBudgetQueryDto } from './dto/get-month-budget-query.dto';

@Controller('budget')
export class CategorySpendingController {
  constructor(private readonly getCategorySpending: GetCategorySpendingUseCase) {}

  @Get('categories/:categoryId')
  async getCategory(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Query() { month }: GetMonthBudgetQueryDto,
  ): Promise<CategorySpendingResponse> {
    return toCategorySpendingResponse(
      await this.getCategorySpending.execute(categoryId, YearMonth.parse(month)),
    );
  }

  @Get('uncategorized')
  async getUncategorized(
    @Query() { month }: GetMonthBudgetQueryDto,
  ): Promise<CategorySpendingResponse> {
    return toCategorySpendingResponse(
      await this.getCategorySpending.execute(null, YearMonth.parse(month)),
    );
  }
}
