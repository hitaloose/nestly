import type { PaymentCandidateFilter } from '@nestly/shared';
import { useState } from 'react';
import { formatMoneyInput, parseMoneyInput } from '../../../shared/lib/money-input';

/** The filter as the user types it. */
export interface PaymentFilterDraft {
  from: string;
  to: string;
  min: string;
  max: string;
}

/** Holds the filter being typed; `filter` is null while `error` says what is wrong with it. */
export function usePaymentFilterForm(applied: PaymentCandidateFilter) {
  const [draft, setDraft] = useState<PaymentFilterDraft>(() => toDraft(applied));
  const change = (field: keyof PaymentFilterDraft) => (value: string) =>
    setDraft((current) => ({ ...current, [field]: value }));
  const error = findDraftError(draft);

  return { draft, change, error, filter: error === null ? toFilter(draft) : null };
}

function toDraft({ from, to, minCents, maxCents }: PaymentCandidateFilter): PaymentFilterDraft {
  return { from, to, min: toAmountText(minCents), max: toAmountText(maxCents) };
}

function toAmountText(cents: number | null): string {
  return cents === null ? '' : formatMoneyInput(cents);
}

function toFilter({ from, to, min, max }: PaymentFilterDraft): PaymentCandidateFilter {
  return { from, to, minCents: parseMoneyInput(min), maxCents: parseMoneyInput(max) };
}

function findDraftError(draft: PaymentFilterDraft): string | null {
  if (!draft.from || !draft.to) {
    return 'Informe as duas datas.';
  }
  if (draft.from > draft.to) {
    return 'A data inicial vem depois da final.';
  }
  if (!isEmptyOrAmount(draft.min) || !isEmptyOrAmount(draft.max)) {
    return 'Informe um valor como 150,00.';
  }
  const { minCents, maxCents } = toFilter(draft);
  const isInverted = minCents !== null && maxCents !== null && minCents > maxCents;
  return isInverted ? 'O valor mínimo é maior que o máximo.' : null;
}

// An empty amount means no limit on that side.
function isEmptyOrAmount(text: string): boolean {
  return text.trim() === '' || parseMoneyInput(text) !== null;
}
