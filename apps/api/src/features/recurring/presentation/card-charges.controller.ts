import { Controller, Get, Query } from '@nestjs/common';
import { PaymentCandidateResponse } from '@nestly/shared';
import { ListCardChargeOptionsUseCase } from '../application/list-card-charge-options.use-case';
import { ListCardChargesQueryDto } from './dto/list-card-charges-query.dto';
import { toPaymentCandidateResponse } from './payment-candidate.presenter';

@Controller('recurring/card-charges')
export class CardChargesController {
  constructor(private readonly listCardChargeOptions: ListCardChargeOptionsUseCase) {}

  @Get()
  async list(@Query() query: ListCardChargesQueryDto): Promise<PaymentCandidateResponse[]> {
    const options = await this.listCardChargeOptions.execute(query.cardAccountId);
    return options.map(toPaymentCandidateResponse);
  }
}
