import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import { CategoryLimitsResponse } from '@nestly/shared';
import { ListCurrentLimitsUseCase } from '../application/list-current-limits.use-case';
import { SetCategoryLimitUseCase } from '../application/set-category-limit.use-case';
import { SetCategoryLimitDto } from './dto/set-category-limit.dto';

@Controller('budget/limits')
export class BudgetLimitsController {
  constructor(
    private readonly listCurrentLimits: ListCurrentLimitsUseCase,
    private readonly setCategoryLimit: SetCategoryLimitUseCase,
  ) {}

  @Get()
  async list(): Promise<CategoryLimitsResponse> {
    const limits = await this.listCurrentLimits.execute();
    return limits.map(({ categoryId, amount }) => ({ categoryId, amountCents: amount.cents }));
  }

  @Put(':categoryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async set(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() body: SetCategoryLimitDto,
  ): Promise<void> {
    await this.setCategoryLimit.execute({ categoryId, amountCents: body.amountCents });
  }
}
