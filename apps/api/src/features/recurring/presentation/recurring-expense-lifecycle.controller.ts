import { Body, Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { AdjustRecurringValueUseCase } from '../application/adjust-recurring-value.use-case';
import { EndRecurringExpenseUseCase } from '../application/end-recurring-expense.use-case';
import { AdjustRecurringValueDto } from './dto/adjust-recurring-value.dto';

@Controller('recurring/:id')
export class RecurringExpenseLifecycleController {
  constructor(
    private readonly adjustRecurringValue: AdjustRecurringValueUseCase,
    private readonly endRecurringExpense: EndRecurringExpenseUseCase,
  ) {}

  @Post('value-versions')
  @HttpCode(HttpStatus.NO_CONTENT)
  async adjust(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AdjustRecurringValueDto,
  ): Promise<void> {
    await this.adjustRecurringValue.execute({ id, ...body });
  }

  @Post('end')
  @HttpCode(HttpStatus.NO_CONTENT)
  async end(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.endRecurringExpense.execute(id);
  }
}
