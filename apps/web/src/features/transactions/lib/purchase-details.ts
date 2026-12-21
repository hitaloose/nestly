import type { PaymentMethod, TransactionResponse } from '@nestly/shared';
import { formatDayMonthAndYear, formatFullMoment, localDateOf } from '../../../shared/lib/dates';
import { formatForeignAmount } from '../../../shared/lib/money';
import { merchantCategoryName } from './merchant-category';

export interface PurchaseDetail {
  label: string;
  value: string;
}

type OptionalDetail = [label: string, value: string | null | undefined];

const SEPARATOR = ' · ';

const PAYMENT_METHOD_NAMES: Record<PaymentMethod, string> = {
  pix: 'Pix',
  boleto: 'Boleto',
  transfer: 'Transferência',
  debit_card: 'Cartão de débito',
};

/** What is known about a purchase, in reading order; what the bank does not tell is left out. */
export function purchaseDetailsOf(
  transaction: TransactionResponse,
  paidBillName: string | null,
): PurchaseDetail[] {
  const details: OptionalDetail[] = [
    ...momentDetails(transaction),
    accountDetail(transaction),
    ['Conta paga', paidBillName],
    ...statementDetails(transaction),
    ['Situação', transaction.pending ? 'Pendente' : 'Confirmada pelo banco'],
  ];
  return details.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

// An installment is dated when it is charged, while the bank's moment is that of the purchase.
function momentDetails(transaction: TransactionResponse): OptionalDetail[] {
  const { occurredOn, installment, details } = transaction;
  const moment = details?.purchasedAt ?? null;
  if (moment !== null && localDateOf(new Date(moment)) === occurredOn) {
    return [['Data', formatFullMoment(moment)], installmentDetail(transaction)];
  }
  const purchasedOn = installment?.purchasedOn;
  return [
    ['Data', formatDayMonthAndYear(occurredOn)],
    installmentDetail(transaction),
    [
      'Compra feita em',
      moment ? formatFullMoment(moment) : purchasedOn && formatDayMonthAndYear(purchasedOn),
    ],
  ];
}

function installmentDetail({ installment }: TransactionResponse): OptionalDetail {
  return ['Parcela', installment && `${installment.number} de ${installment.total}`];
}

function accountDetail(transaction: TransactionResponse): OptionalDetail {
  const { institution, accountName, accountKind, details } = transaction;
  const digits = details?.cardLastDigits;
  const parts = [
    accountName.includes(institution) ? null : institution,
    accountName,
    digits ? `final ${digits}` : null,
  ];
  return [accountKind === 'credit_card' ? 'Cartão' : 'Conta', joinKnown(parts)];
}

function statementDetails(transaction: TransactionResponse): OptionalDetail[] {
  const { description, displayName, details } = transaction;
  const { merchant, receiver, paymentMethod, originalAmount } = details ?? {};
  return [
    ['No extrato', description === displayName ? null : description],
    ['Forma', paymentMethod && PAYMENT_METHOD_NAMES[paymentMethod]],
    ['Quem recebeu', receiver && joinKnown([receiver.name, receiver.document])],
    ['Razão social', merchant?.businessName],
    ['CNPJ', merchant?.cnpj],
    ['Ramo', merchant?.mcc && merchantCategoryName(merchant.mcc)],
    ['Valor original', originalAmount && formatForeignAmount(originalAmount)],
  ];
}

function joinKnown(parts: readonly (string | null)[]): string {
  return parts.filter((part) => part !== null).join(SEPARATOR);
}
