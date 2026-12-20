import { Controller, Get, Query } from '@nestjs/common';
import { BillPaymentListResponse, YearMonth } from '@nestly/shared';
import { ListMonthBillPaymentsUseCase } from '../application/list-month-bill-payments.use-case';
import { ListBillPaymentsQueryDto } from './dto/list-bill-payments-query.dto';

@Controller('bill-payments')
export class BillPaymentsController {
  constructor(private readonly listMonthBillPayments: ListMonthBillPaymentsUseCase) {}

  @Get()
  list(@Query() query: ListBillPaymentsQueryDto): Promise<BillPaymentListResponse> {
    return this.listMonthBillPayments.execute(YearMonth.parse(query.month));
  }
}
