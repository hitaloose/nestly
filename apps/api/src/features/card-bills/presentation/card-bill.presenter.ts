import {
  CardBillInstallmentResponse,
  CardBillListResponse,
  CardBillResponse,
  YearMonth,
} from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CardBillOfMonth } from '../application/get-month-card-bills.use-case';
import { BillInstallmentLine } from '../domain/month-card-bill';

export function toCardBillListResponse(
  month: YearMonth,
  bills: readonly CardBillOfMonth[],
): CardBillListResponse {
  return {
    month: month.toString(),
    totalCents: Money.sum(bills.map(({ bill }) => bill.total)).cents,
    bills: bills.map(toCardBillResponse),
  };
}

function toCardBillResponse({ account, bill }: CardBillOfMonth): CardBillResponse {
  return {
    id: bill.billId,
    institution: account.institution,
    accountName: account.name,
    month: bill.month.toString(),
    closingDate: bill.closingDate?.value ?? null,
    dueDate: bill.dueDate?.value ?? null,
    totalCents: bill.total.cents,
    status: bill.status,
    confirmed: bill.confirmed,
    projected: bill.projected,
    installments: bill.installments.map(toInstallmentResponse),
  };
}

function toInstallmentResponse(line: BillInstallmentLine): CardBillInstallmentResponse {
  return {
    displayName: line.displayName,
    number: line.number,
    total: line.total,
    amountCents: line.amount.cents,
    projected: line.projected,
  };
}
