import { Controller, Get, Query } from '@nestjs/common';
import { CardBillListResponse, YearMonth } from '@nestly/shared';
import { GetMonthCardBillsUseCase } from '../application/get-month-card-bills.use-case';
import { toCardBillListResponse } from './card-bill.presenter';
import { ListCardBillsQueryDto } from './dto/list-card-bills-query.dto';

@Controller('card-bills')
export class CardBillsController {
  constructor(private readonly getMonthCardBills: GetMonthCardBillsUseCase) {}

  @Get()
  async list(@Query() query: ListCardBillsQueryDto): Promise<CardBillListResponse> {
    const month = YearMonth.parse(query.month);
    return toCardBillListResponse(month, await this.getMonthCardBills.execute(month));
  }
}
