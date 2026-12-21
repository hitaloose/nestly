import {
  defaultPaymentCandidateFilter,
  formatMoney,
  type MonthlyEntryResponse,
  type PaymentCandidateResponse,
  type YearMonth,
} from '@nestly/shared';
import { useState } from 'react';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { useLinkEntryPayment } from '../hooks/useLinkEntryPayment';
import { usePaymentCandidates } from '../hooks/usePaymentCandidates';
import { purchaseOriginLabel } from '../lib/payment-labels';
import { MutationError } from './MutationError';
import { PaymentFilter } from './PaymentFilter';

interface PaymentCandidatesSheetProps {
  entry: MonthlyEntryResponse;
  entryId: string;
  month: YearMonth;
  onClose: () => void;
}

/** Choosing a purchase links it to the bill and settles the bill if it was still open. */
export function PaymentCandidatesSheet({
  entry,
  entryId,
  month,
  onClose,
}: PaymentCandidatesSheetProps) {
  const defaultFilter = defaultPaymentCandidateFilter(month, entry.expectedCents);
  const [filter, setFilter] = useState(defaultFilter);
  const candidates = usePaymentCandidates(entryId, filter);
  const link = useLinkEntryPayment();
  const choose = (candidate: PaymentCandidateResponse) =>
    link.mutate({ entryId, transactionId: candidate.transactionId }, { onSuccess: onClose });

  return (
    <BottomSheet
      open
      title={`Qual compra pagou ${entry.name}?`}
      onClose={onClose}
      header={
        <PaymentFilter
          filter={filter}
          defaultFilter={defaultFilter}
          month={month}
          onChange={setFilter}
        />
      }
    >
      <MutationError mutation={link} />
      {candidates.isPending && <p className="text-sm text-muted">Carregando…</p>}
      {candidates.isError && (
        <p className="text-sm text-danger">Não foi possível carregar as compras.</p>
      )}
      {candidates.data?.length === 0 && (
        <p className="text-sm text-muted">
          Nenhuma compra com esse filtro. Mude o período ou o valor para procurar mais.
        </p>
      )}
      {candidates.data && candidates.data.length > 0 && (
        <ul aria-label="Compras" className="flex flex-col">
          {candidates.data.map((candidate) => (
            <li key={candidate.transactionId} className="border-b border-divider last:border-b-0">
              <CandidateButton candidate={candidate} disabled={link.isPending} onChoose={choose} />
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}

interface CandidateButtonProps {
  candidate: PaymentCandidateResponse;
  disabled: boolean;
  onChoose: (candidate: PaymentCandidateResponse) => void;
}

function CandidateButton({ candidate, disabled, onChoose }: CandidateButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChoose(candidate)}
      className="flex min-h-14 w-full items-center gap-3 py-2 text-left disabled:opacity-50"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{candidate.displayName}</span>
        <span className="block text-xs text-muted">{purchaseOriginLabel(candidate)}</span>
      </span>
      <span className="font-display text-[15px] font-semibold tabular-nums">
        {formatMoney(candidate.amountCents)}
      </span>
    </button>
  );
}
