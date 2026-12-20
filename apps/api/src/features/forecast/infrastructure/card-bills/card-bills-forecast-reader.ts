import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import {
  CardBillOfMonth,
  GetMonthCardBillsUseCase,
} from '../../../card-bills/application/get-month-card-bills.use-case';
import { ForecastCardBillReader } from '../../application/ports/forecast-card-bill.reader';
import { ForecastBill } from '../../domain/forecast-sources';

/** Reads each card's bill of a month through the use case the card bills feature exports. */
@Injectable()
export class CardBillsForecastReader implements ForecastCardBillReader {
  constructor(private readonly getMonthCardBills: GetMonthCardBillsUseCase) {}

  async billsOf(month: YearMonth): Promise<ForecastBill[]> {
    return (await this.getMonthCardBills.execute(month)).map(toForecastBill);
  }
}

function toForecastBill({ account, bill }: CardBillOfMonth): ForecastBill {
  return {
    institution: account.institution,
    accountName: account.name,
    closingDate: bill.closingDate,
    dueDate: bill.dueDate,
    total: bill.total,
    projected: bill.projected,
    purchases: bill.purchases,
    installments: bill.installments.map(({ displayName, number, total, amount }) => ({
      displayName,
      number,
      total,
      amount,
    })),
  };
}
