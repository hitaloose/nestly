import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ClassificationRunResponse, LearnedMerchantCountsResponse } from '@nestly/shared';
import { ClassifyPendingTransactionsUseCase } from '../application/classify-pending-transactions.use-case';
import { CountLearnedMerchantsUseCase } from '../application/count-learned-merchants.use-case';

@Controller('classification')
export class ClassificationController {
  constructor(
    private readonly classifyPending: ClassifyPendingTransactionsUseCase,
    private readonly countLearnedMerchants: CountLearnedMerchantsUseCase,
  ) {}

  @Post('run')
  @HttpCode(HttpStatus.OK)
  run(): Promise<ClassificationRunResponse> {
    return this.classifyPending.execute();
  }

  @Get('learned-merchants')
  learnedMerchants(): Promise<LearnedMerchantCountsResponse> {
    return this.countLearnedMerchants.execute();
  }
}
