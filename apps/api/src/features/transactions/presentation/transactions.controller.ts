import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { TransactionListResponse, YearMonth } from '@nestly/shared';
import { CountTransactionAgainUseCase } from '../application/count-transaction-again.use-case';
import { IgnoreTransactionUseCase } from '../application/ignore-transaction.use-case';
import { ListMonthTransactionsUseCase } from '../application/list-month-transactions.use-case';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto';
import { toTransactionListResponse } from './transaction.presenter';

@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly listMonthTransactions: ListMonthTransactionsUseCase,
    private readonly ignoreTransaction: IgnoreTransactionUseCase,
    private readonly countTransactionAgain: CountTransactionAgainUseCase,
  ) {}

  @Get()
  async list(@Query() query: ListTransactionsQueryDto): Promise<TransactionListResponse> {
    const month = await this.listMonthTransactions.execute(YearMonth.parse(query.month));
    return toTransactionListResponse(month);
  }

  @Post(':id/ignore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async ignore(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.ignoreTransaction.execute(id);
  }

  @Post(':id/unignore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unignore(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.countTransactionAgain.execute(id);
  }
}
