import type { RecurringExpenseResponse } from '@nestly/shared';
import { useDeleteRecurringExpense } from '../hooks/useDeleteRecurringExpense';
import { ConfirmButton } from './ConfirmButton';

export function DeleteRecurringButton({ expense }: { expense: RecurringExpenseResponse }) {
  const deleteRecurring = useDeleteRecurringExpense();
  return (
    <ConfirmButton
      label="Excluir recorrente"
      confirmLabel="Confirmar: excluir e apagar as contas em aberto"
      isPending={deleteRecurring.isPending}
      error={deleteRecurring.error}
      onConfirm={() => deleteRecurring.mutate(expense.id)}
    />
  );
}
