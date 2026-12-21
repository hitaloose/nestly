import {
  ForecastCardBillResponse,
  ForecastCardsResponse,
  ForecastDeductionResponse,
  ForecastInstallmentResponse,
  ForecastMonthResponse,
  ForecastRecurringGroupResponse,
  ForecastResponse,
} from '@nestly/shared';
import { CardDeduction } from '../domain/card-charge';
import { ForecastBill, ForecastInstallment } from '../domain/forecast-sources';
import { CardsForecast, MonthForecast } from '../domain/month-forecast';
import { RecurringChargeGroup } from '../domain/recurring-charges';

export function toForecastResponse(months: readonly MonthForecast[]): ForecastResponse {
  return { months: months.map(toMonthResponse) };
}

function toMonthResponse(forecast: MonthForecast): ForecastMonthResponse {
  return {
    month: forecast.month.toString(),
    totalCents: forecast.total.cents,
    plannedCents: forecast.planned?.cents ?? null,
    cards: toCardsResponse(forecast.cards),
    fixed: toGroupResponse(forecast.fixed),
    estimated: toGroupResponse(forecast.estimated),
    installments: forecast.installments.map(toInstallmentResponse),
  };
}

function toCardsResponse(cards: CardsForecast): ForecastCardsResponse {
  return {
    totalCents: cards.total.cents,
    bills: cards.bills.map(toCardBillResponse),
    paidByRecurring: toDeductionResponse(cards.paidByRecurring),
    ignored: toDeductionResponse(cards.ignored),
  };
}

function toDeductionResponse({ total, count }: CardDeduction): ForecastDeductionResponse {
  return { totalCents: total.cents, count };
}

function toCardBillResponse(bill: ForecastBill): ForecastCardBillResponse {
  return {
    institution: bill.institution,
    accountName: bill.accountName,
    closingDate: bill.closingDate?.value ?? null,
    dueDate: bill.dueDate?.value ?? null,
    totalCents: bill.total.cents,
    projected: bill.projected,
  };
}

function toGroupResponse(group: RecurringChargeGroup): ForecastRecurringGroupResponse {
  return {
    totalCents: group.total.cents,
    charges: group.charges.map(({ name, amount }) => ({ name, amountCents: amount.cents })),
  };
}

function toInstallmentResponse(line: ForecastInstallment): ForecastInstallmentResponse {
  return {
    displayName: line.displayName,
    number: line.number,
    total: line.total,
    amountCents: line.amount.cents,
  };
}
