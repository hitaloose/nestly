import {
  ForecastCardBillResponse,
  ForecastInstallmentResponse,
  ForecastMonthResponse,
  ForecastRecurringGroupResponse,
  ForecastResponse,
} from '@nestly/shared';
import { ForecastInstallment } from '../domain/forecast-sources';
import { ChargedBill, MonthForecast } from '../domain/month-forecast';
import { RecurringChargeGroup } from '../domain/recurring-charges';

export function toForecastResponse(months: readonly MonthForecast[]): ForecastResponse {
  return { months: months.map(toMonthResponse) };
}

function toMonthResponse(forecast: MonthForecast): ForecastMonthResponse {
  return {
    month: forecast.month.toString(),
    totalCents: forecast.total.cents,
    plannedCents: forecast.planned?.cents ?? null,
    cards: {
      totalCents: forecast.cards.total.cents,
      bills: forecast.cards.bills.map(toCardBillResponse),
    },
    fixed: toGroupResponse(forecast.fixed),
    estimated: toGroupResponse(forecast.estimated),
    installments: forecast.installments.map(toInstallmentResponse),
  };
}

function toCardBillResponse({ bill, charge }: ChargedBill): ForecastCardBillResponse {
  return {
    institution: bill.institution,
    accountName: bill.accountName,
    closingDate: bill.closingDate?.value ?? null,
    dueDate: bill.dueDate?.value ?? null,
    totalCents: charge.cents,
    projected: bill.projected,
  };
}

function toGroupResponse(group: RecurringChargeGroup): ForecastRecurringGroupResponse {
  return { totalCents: group.total.cents, names: group.names };
}

function toInstallmentResponse(line: ForecastInstallment): ForecastInstallmentResponse {
  return {
    displayName: line.displayName,
    number: line.number,
    total: line.total,
    amountCents: line.amount.cents,
  };
}
