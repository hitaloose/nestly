import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
} from '@nestjs/common';
import { PaymentCandidateResponse } from '@nestly/shared';
import { LinkEntryPaymentUseCase } from '../application/link-entry-payment.use-case';
import { ListPaymentCandidatesUseCase } from '../application/list-payment-candidates.use-case';
import { UnlinkEntryPaymentUseCase } from '../application/unlink-entry-payment.use-case';
import { LinkEntryPaymentDto } from './dto/link-entry-payment.dto';
import {
  ListPaymentCandidatesQueryDto,
  toPaymentCandidateFilter,
} from './dto/list-payment-candidates-query.dto';
import { toPaymentCandidateResponse } from './payment-candidate.presenter';

@Controller('monthly-entries/:id')
export class MonthlyEntryPaymentController {
  constructor(
    private readonly listPaymentCandidates: ListPaymentCandidatesUseCase,
    private readonly linkEntryPayment: LinkEntryPaymentUseCase,
    private readonly unlinkEntryPayment: UnlinkEntryPaymentUseCase,
  ) {}

  @Get('payment-candidates')
  async candidates(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListPaymentCandidatesQueryDto,
  ): Promise<PaymentCandidateResponse[]> {
    const candidates = await this.listPaymentCandidates.execute(
      id,
      toPaymentCandidateFilter(query),
    );
    return candidates.map(toPaymentCandidateResponse);
  }

  @Put('payment')
  @HttpCode(HttpStatus.NO_CONTENT)
  async link(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: LinkEntryPaymentDto,
  ): Promise<void> {
    await this.linkEntryPayment.execute({ entryId: id, transactionId: body.transactionId });
  }

  @Delete('payment')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unlink(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.unlinkEntryPayment.execute(id);
  }
}
