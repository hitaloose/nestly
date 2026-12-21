import {
  RECURRING_NAME_MAX_LENGTH,
  type PaymentCandidateResponse,
  type RecurringExpenseResponse,
  type UpdateRecurringExpenseRequest,
} from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { FormError } from '../../categories/components/FormError';
import { useUpdateRecurringExpense } from '../hooks/useUpdateRecurringExpense';
import { parseDueDayInput } from '../lib/due-day-input';
import { recurringErrorMessage } from '../lib/recurring-error-message';
import { dueDayFieldLabel } from '../lib/card-labels';
import { CardChoice } from './CardChoice';
import { CategoryChoice } from './CategoryChoice';
import { ChargePurchaseSelect } from './ChargePurchaseSelect';
import { PRIMARY_BUTTON_CLASS } from './fields';
import { TextField } from './TextField';

interface EditRegistrationFormProps {
  expense: RecurringExpenseResponse;
  onDone: () => void;
}

export function EditRegistrationForm({ expense, onDone }: EditRegistrationFormProps) {
  const [name, setName] = useState(expense.name);
  const [dueDay, setDueDay] = useState(String(expense.dueDay));
  const [categoryId, setCategoryId] = useState(expense.category.id);
  const [cardAccountId, setCardAccountId] = useState(expense.card?.accountId ?? null);
  const [charge, setCharge] = useState<PaymentCandidateResponse | null>(null);
  const updateRecurring = useUpdateRecurringExpense();
  const parsedDueDay = parseDueDayInput(dueDay);
  const isValid = name.trim() !== '' && parsedDueDay !== null;

  function chooseCard(chosen: string | null) {
    setCardAccountId(chosen);
    setCharge(null);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (parsedDueDay === null) {
      return;
    }
    const changes: UpdateRecurringExpenseRequest = {
      name: name.trim(),
      dueDay: parsedDueDay,
      // Only sent when it changes: the current category may have been archived since.
      ...(categoryId !== expense.category.id && { categoryId }),
      ...(cardAccountId !== (expense.card?.accountId ?? null) && { cardAccountId }),
      ...(charge && { chargeTransactionId: charge.transactionId }),
    };
    updateRecurring.mutate({ id: expense.id, changes }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <TextField
          label="Nome"
          maxLength={RECURRING_NAME_MAX_LENGTH}
          value={name}
          onChange={setName}
        />
        <TextField
          label={dueDayFieldLabel(cardAccountId !== null)}
          inputMode="numeric"
          className="w-24 font-display tabular-nums"
          value={dueDay}
          onChange={setDueDay}
        />
      </div>
      <CategoryChoice value={categoryId} onChange={setCategoryId} />
      <CardChoice value={cardAccountId} onChange={chooseCard} />
      {cardAccountId !== null && (
        <ChargePurchaseSelect
          cardAccountId={cardAccountId}
          value={charge}
          onChange={setCharge}
          merchantName={expense.card?.merchantName}
        />
      )}
      <FormError
        message={updateRecurring.isError ? recurringErrorMessage(updateRecurring.error) : null}
      />
      <button
        type="submit"
        disabled={!isValid || updateRecurring.isPending}
        className={PRIMARY_BUTTON_CLASS}
      >
        Salvar cadastro
      </button>
    </form>
  );
}
