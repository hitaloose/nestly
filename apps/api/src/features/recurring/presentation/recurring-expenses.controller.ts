import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreatedRecurringExpenseResponse, RecurringExpenseResponse } from '@nestly/shared';
import { CreateRecurringExpenseUseCase } from '../application/create-recurring-expense.use-case';
import { ListRecurringExpensesUseCase } from '../application/list-recurring-expenses.use-case';
import { UpdateRecurringExpenseUseCase } from '../application/update-recurring-expense.use-case';
import { CreateRecurringExpenseDto } from './dto/create-recurring-expense.dto';
import { UpdateRecurringExpenseDto } from './dto/update-recurring-expense.dto';
import { toRecurringExpenseResponse } from './recurring-expense.presenter';

@Controller('recurring')
export class RecurringExpensesController {
  constructor(
    private readonly listRecurringExpenses: ListRecurringExpensesUseCase,
    private readonly createRecurringExpense: CreateRecurringExpenseUseCase,
    private readonly updateRecurringExpense: UpdateRecurringExpenseUseCase,
  ) {}

  @Get()
  async list(): Promise<RecurringExpenseResponse[]> {
    const overviews = await this.listRecurringExpenses.execute();
    return overviews.map(toRecurringExpenseResponse);
  }

  @Post()
  async create(@Body() body: CreateRecurringExpenseDto): Promise<CreatedRecurringExpenseResponse> {
    const expense = await this.createRecurringExpense.execute(body);
    return { id: expense.id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateRecurringExpenseDto,
  ): Promise<void> {
    await this.updateRecurringExpense.execute({ id, ...body });
  }
}
