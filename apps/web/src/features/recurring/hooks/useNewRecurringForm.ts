import {
  RECURRING_NAME_MAX_LENGTH,
  type CreateRecurringExpenseRequest,
  type RecurringKind,
} from '@nestly/shared';
import { useState } from 'react';
import { currentMonthOf } from '../../../shared/lib/dates';
import { parseMoneyInput } from '../../../shared/lib/money-input';
import { parseDueDayInput } from '../lib/due-day-input';

export interface NewRecurringFields {
  name: string;
  kind: RecurringKind;
  amount: string;
  dueDay: string;
  categoryId: string | null;
  startMonth: string;
  endMonth: string;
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
  };
}

/** The new recurring form, with the request it makes once every field is valid. */
export function useNewRecurringForm() {
  const [fields, setFields] = useState(initialFields);
  const change = <K extends keyof NewRecurringFields>(key: K, value: NewRecurringFields[K]) =>
    setFields((current) => ({ ...current, [key]: value }));
  return { fields, change, request: toRequest(fields) };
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
  };
}

// An end month left before a later-picked start month is dropped instead of sent invalid.
function endMonthOf(fields: NewRecurringFields): string | null {
  return fields.endMonth !== '' && fields.endMonth >= fields.startMonth ? fields.endMonth : null;
}
