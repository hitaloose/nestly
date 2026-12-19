import type { RecurringExpenseResponse, YearMonth } from '@nestly/shared';
import { useState } from 'react';
import { formatMonthLabel } from '../../../shared/lib/dates';
import { FormError } from '../../categories/components/FormError';
import { useEndRecurringExpense } from '../hooks/useEndRecurringExpense';
import { recurringErrorMessage } from '../lib/recurring-error-message';

interface EndRecurringButtonProps {
  expense: RecurringExpenseResponse;
  currentMonth: YearMonth;
}

const LINK_BUTTON = 'min-h-touch text-sm font-semibold';

// Ending cannot be undone from the app, so it asks for a second tap that names the last month.
export function EndRecurringButton({ expense, currentMonth }: EndRecurringButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const endRecurring = useEndRecurringExpense();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${LINK_BUTTON} text-danger`}
      >
        Encerrar recorrente
      </button>
    );
  }
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        disabled={endRecurring.isPending}
        onClick={() => endRecurring.mutate(expense.id)}
        className={`${LINK_BUTTON} text-danger`}
      >
        Confirmar: {formatMonthLabel(currentMonth)} é o último mês
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className={`${LINK_BUTTON} text-muted`}
      >
        Cancelar
      </button>
      <FormError
        message={endRecurring.isError ? recurringErrorMessage(endRecurring.error) : null}
      />
    </div>
  );
}
