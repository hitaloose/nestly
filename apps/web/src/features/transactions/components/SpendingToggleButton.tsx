import type { TransactionResponse } from '@nestly/shared';
import { FormError } from '../../categories/components/FormError';
import { useTransactionSpending } from '../hooks/useTransactionSpending';

const SPENDING_ERROR = 'Não foi possível salvar. Tente de novo.';

interface SpendingToggleButtonProps {
  transaction: TransactionResponse;
  onDone: () => void;
}

/** Leaves the purchase out of every total, or counts it again. */
export function SpendingToggleButton({ transaction, onDone }: SpendingToggleButtonProps) {
  const spending = useTransactionSpending();
  const { id, ignored } = transaction;

  return (
    <>
      <button
        type="button"
        disabled={spending.isPending}
        onClick={() =>
          spending.mutate({ transactionId: id, ignore: !ignored }, { onSuccess: onDone })
        }
        className={`h-11 rounded-xl border border-border text-sm font-semibold ${
          ignored ? 'text-primary' : 'text-muted'
        }`}
      >
        {ignored ? 'Voltar a contar' : 'Ignorar nos gastos'}
      </button>
      <FormError message={spending.isError ? SPENDING_ERROR : null} />
    </>
  );
}
