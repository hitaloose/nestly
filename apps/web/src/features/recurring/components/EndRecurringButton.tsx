import type { RecurringExpenseResponse, YearMonth } from '@nestly/shared';
import { formatMonthLabel } from '../../../shared/lib/dates';
import { useEndRecurringExpense } from '../hooks/useEndRecurringExpense';
import { ConfirmButton } from './ConfirmButton';

interface EndRecurringButtonProps {
  expense: RecurringExpenseResponse;
  currentMonth: YearMonth;
}

export function EndRecurringButton({ expense, currentMonth }: EndRecurringButtonProps) {
  const endRecurring = useEndRecurringExpense();
  return (
    <ConfirmButton
      label="Encerrar recorrente"
      confirmLabel={`Confirmar: ${formatMonthLabel(currentMonth)} é o último mês`}
      isPending={endRecurring.isPending}
      error={endRecurring.error}
      onConfirm={() => endRecurring.mutate(expense.id)}
    />
  );
}
