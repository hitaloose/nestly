import { Body, Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CategorizeTransactionUseCase } from '../application/categorize-transaction.use-case';
import { CategorizeTransactionDto } from './dto/categorize-transaction.dto';

@Controller('transactions/:id/category')
export class TransactionCategoryController {
  constructor(private readonly categorizeTransaction: CategorizeTransactionUseCase) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async categorize(
    @Param('id', ParseUUIDPipe) transactionId: string,
    @Body() body: CategorizeTransactionDto,
  ): Promise<void> {
    await this.categorizeTransaction.execute({ transactionId, ...body });
  }
}
