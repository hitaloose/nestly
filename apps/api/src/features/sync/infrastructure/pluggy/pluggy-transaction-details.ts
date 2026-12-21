import { TZDate } from '@date-fns/tz';
import { APP_TIME_ZONE, PaymentMethod } from '@nestly/shared';
import { isValid, startOfDay } from 'date-fns';
import { Transaction } from 'pluggy-sdk';
import { BankTransactionDetails } from '../../application/ports/bank-data-source';
import { toCents } from './pluggy-cents';
import { toSafeDocument } from './pluggy-documents';

const HOME_CURRENCY = 'BRL';
const CARD_LAST_DIGITS = 4;
const MCC_LENGTH = 4;
const DEBIT_CARD_OPERATION = 'CARTAO';

const PAYMENT_METHODS: Partial<Record<string, PaymentMethod>> = {
  PIX: 'pix',
  BOLETO: 'boleto',
  TEF: 'transfer',
};

/** What helps the user recognize a purchase, out of all that Pluggy sends. */
export function toBankDetails(transaction: Transaction): BankTransactionDetails {
  const merchant = toMerchant(transaction);
  return {
    purchasedAt: toPurchaseMoment(transaction),
    cardLastDigits: transaction.creditCardMetadata?.cardNumber?.slice(-CARD_LAST_DIGITS) || null,
    merchant,
    paymentMethod: toPaymentMethod(transaction),
    receiver: toReceiver(transaction, merchant?.cnpj ?? null),
    originalAmount: toOriginalAmount(transaction),
  };
}

// The date of a card transaction may be the day it was billed, so only its own moment is trusted.
function toPurchaseMoment({ creditCardMetadata, date }: Transaction): string | null {
  const moment = creditCardMetadata ? creditCardMetadata.transactionDateTime : date;
  if (!moment) {
    return null;
  }
  const instant = new Date(moment);
  return isValid(instant) && !isMidnightInBrazil(instant) ? instant.toISOString() : null;
}

// Banks that only know the day send its first instant.
function isMidnightInBrazil(instant: Date): boolean {
  return startOfDay(new TZDate(instant, APP_TIME_ZONE)).getTime() === instant.getTime();
}

function toMerchant({
  merchant,
  creditCardMetadata,
}: Transaction): BankTransactionDetails['merchant'] {
  const businessName = merchant?.businessName || null;
  const cnpj = toSafeDocument(merchant?.cnpj);
  const mcc = creditCardMetadata?.payeeMCC?.toString().padStart(MCC_LENGTH, '0') ?? null;
  return businessName || cnpj || mcc ? { businessName, cnpj, mcc } : null;
}

function toPaymentMethod({ paymentData, operationType }: Transaction): PaymentMethod | null {
  if (operationType === DEBIT_CARD_OPERATION) {
    return 'debit_card';
  }
  return PAYMENT_METHODS[paymentData?.paymentMethod ?? ''] ?? null;
}

function toReceiver(
  { paymentData }: Transaction,
  merchantCnpj: string | null,
): BankTransactionDetails['receiver'] {
  const name = paymentData?.receiver?.name || null;
  const document = toSafeDocument(paymentData?.receiver?.documentNumber?.value);
  const isMerchant = document !== null && document === merchantCnpj;
  return isMerchant || (!name && !document) ? null : { name, document };
}

function toOriginalAmount({
  currencyCode,
  amount,
}: Transaction): BankTransactionDetails['originalAmount'] {
  return currencyCode === HOME_CURRENCY
    ? null
    : { currency: currencyCode, amountCents: toCents(amount) };
}
