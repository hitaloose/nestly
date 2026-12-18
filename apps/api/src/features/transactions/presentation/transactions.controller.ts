import { Controller, Get, Query } from '@nestjs/common';
import { TransactionListResponse, YearMonth } from '@nestly/shared';
import { ListMonthTransactionsUseCase } from '../application/list-month-transactions.use-case';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto';
import { toTransactionListResponse } from './transaction.presenter';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly listMonthTransactions: ListMonthTransactionsUseCase) {}

  @Get()
  async list(@Query() query: ListTransactionsQueryDto): Promise<TransactionListResponse> {
    const month = await this.listMonthTransactions.execute(YearMonth.parse(query.month));
    return toTransactionListResponse(month);
  }
}
