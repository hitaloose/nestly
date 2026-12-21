import {
  RECURRING_NAME_MAX_LENGTH,
  type CardChargeRequest,
  type CreateRecurringExpenseRequest,
  type PaymentCandidateResponse,
  type RecurringKind,
} from '@nestly/shared';
import { useState } from 'react';
import { currentMonthOf, dayOfMonth } from '../../../shared/lib/dates';
import { formatMoneyInput, parseMoneyInput } from '../../../shared/lib/money-input';
import { parseDueDayInput } from '../lib/due-day-input';

export interface NewRecurringFields {
  name: string;
  kind: RecurringKind;
  amount: string;
  dueDay: string;
  categoryId: string | null;
  startMonth: string;
  endMonth: string;
  cardAccountId: string | null;
  /** The earlier purchase that shows who charges the card. */
  charge: PaymentCandidateResponse | null;
}

function initialFields(): NewRecurringFields {
  return {
    name: '',
    kind: 'fixed',
    amount: '',
    dueDay: '',
    categoryId: null,
    startMonth: currentMonthOf(new Date()).toString(),
    endMonth: '',
    cardAccountId: null,
    charge: null,
  };
}

/** The new recurring form, with the request it makes once every field is valid. */
export function useNewRecurringForm() {
  const [fields, setFields] = useState(initialFields);
  const change = <K extends keyof NewRecurringFields>(key: K, value: NewRecurringFields[K]) =>
    setFields((current) => ({ ...current, [key]: value }));
  // The charge was made on the previous card, so it says nothing about the new one.
  const chooseCard = (cardAccountId: string | null) =>
    setFields((current) => ({ ...current, cardAccountId, charge: null }));
  const chooseCharge = (charge: PaymentCandidateResponse | null) =>
    setFields((current) => withCharge(current, charge));
  return { fields, change, chooseCard, chooseCharge, request: toRequest(fields) };
}

// The charge suggests the amount and the day, but never replaces what was already typed.
function withCharge(
  fields: NewRecurringFields,
  charge: PaymentCandidateResponse | null,
): NewRecurringFields {
  if (charge === null) {
    return { ...fields, charge };
  }
  return {
    ...fields,
    charge,
    amount: fields.amount || formatMoneyInput(charge.amountCents),
    dueDay: fields.dueDay || String(dayOfMonth(charge.occurredOn)),
  };
}

function toRequest(fields: NewRecurringFields): CreateRecurringExpenseRequest | null {
  const name = fields.name.trim();
  const amountCents = parseMoneyInput(fields.amount);
  const dueDay = parseDueDayInput(fields.dueDay);
  const isNameValid = name.length > 0 && name.length <= RECURRING_NAME_MAX_LENGTH;
  if (!isNameValid || !amountCents || dueDay === null || fields.categoryId === null) {
    return null;
  }
  return {
    name,
    kind: fields.kind,
    categoryId: fields.categoryId,
    dueDay,
    startMonth: fields.startMonth,
    endMonth: endMonthOf(fields),
    amountCents,
    ...cardChargeOf(fields),
  };
}

function cardChargeOf({ cardAccountId, charge }: NewRecurringFields): CardChargeRequest {
  if (cardAccountId === null) {
    return {};
  }
  return { cardAccountId, ...(charge && { chargeTransactionId: charge.transactionId }) };
}

// An end month left before a later-picked start month is dropped instead of sent invalid.
function endMonthOf(fields: NewRecurringFields): string | null {
  return fields.endMonth !== '' && fields.endMonth >= fields.startMonth ? fields.endMonth : null;
}
