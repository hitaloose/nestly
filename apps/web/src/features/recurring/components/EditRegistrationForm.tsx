import { RECURRING_NAME_MAX_LENGTH, type RecurringExpenseResponse } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { FormError } from '../../categories/components/FormError';
import { useUpdateRecurringExpense } from '../hooks/useUpdateRecurringExpense';
import { parseDueDayInput } from '../lib/due-day-input';
import { recurringErrorMessage } from '../lib/recurring-error-message';
import { CategoryChoice } from './CategoryChoice';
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
  const updateRecurring = useUpdateRecurringExpense();
  const parsedDueDay = parseDueDayInput(dueDay);
  const isValid = name.trim() !== '' && parsedDueDay !== null;

  function save(event: FormEvent) {
    event.preventDefault();
    if (parsedDueDay === null) {
      return;
    }
    // The category is only sent when it changes: the current one may have been archived since.
    const categoryChange = categoryId === expense.category.id ? {} : { categoryId };
    updateRecurring.mutate(
      { id: expense.id, changes: { name: name.trim(), dueDay: parsedDueDay, ...categoryChange } },
      { onSuccess: onDone },
    );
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
          label="Vence todo dia"
          inputMode="numeric"
          className="w-24 font-display tabular-nums"
          value={dueDay}
          onChange={setDueDay}
        />
      </div>
      <CategoryChoice value={categoryId} onChange={setCategoryId} />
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
