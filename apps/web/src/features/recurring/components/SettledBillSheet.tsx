import type { MonthlyEntryResponse, PaymentCandidateResponse, YearMonth } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { formatMonthName } from '../../../shared/lib/dates';
import { formatMoneyInput, parseMoneyInput } from '../../../shared/lib/money-input';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { useReopenMonthlyEntry } from '../hooks/useReopenMonthlyEntry';
import { useSettleMonthlyEntry } from '../hooks/useSettleMonthlyEntry';
import { useUnlinkEntryPayment } from '../hooks/useUnlinkEntryPayment';
import { purchaseDetailsLabel } from '../lib/payment-labels';
import { PRIMARY_BUTTON_CLASS } from './fields';

const SECONDARY_BUTTON_CLASS =
  'h-11 rounded-xl border border-border bg-surface text-sm font-semibold text-primary';
import { MutationError } from './MutationError';
import { PaymentCandidatesSheet } from './PaymentCandidatesSheet';
import { TextField } from './TextField';

interface SettledBillSheetProps {
  entry: MonthlyEntryResponse;
  month: YearMonth;
  onClose: () => void;
}

export function SettledBillSheet({ entry, month, onClose }: SettledBillSheetProps) {
  const reopen = useReopenMonthlyEntry();
  const [choosingPurchase, setChoosingPurchase] = useState(false);
  const isEstimated = entry.kind === 'estimated';

  if (choosingPurchase && entry.id) {
    return (
      <PaymentCandidatesSheet entry={entry} entryId={entry.id} month={month} onClose={onClose} />
    );
  }
  return (
    <BottomSheet open title={`${entry.name} · ${formatMonthName(month)}`} onClose={onClose}>
      <PaymentSection entry={entry} onChoose={() => setChoosingPurchase(true)} />
      {isEstimated && <ChangeActualForm entry={entry} onDone={onClose} />}
      <button
        type="button"
        disabled={reopen.isPending}
        onClick={() => entry.id && reopen.mutate(entry.id, { onSuccess: onClose })}
        className="h-11 rounded-xl border border-border text-sm font-semibold text-danger"
      >
        {isEstimated ? 'Desfazer acerto' : 'Desfazer pagamento'}
      </button>
      <MutationError mutation={reopen} />
    </BottomSheet>
  );
}

interface PaymentSectionProps {
  entry: MonthlyEntryResponse;
  onChoose: () => void;
}

// The purchase that paid the bill stops counting on its own in the budget.
function PaymentSection({ entry, onChoose }: PaymentSectionProps) {
  if (!entry.payment) {
    return (
      <button type="button" onClick={onChoose} className={SECONDARY_BUTTON_CLASS}>
        Vincular compra
      </button>
    );
  }
  return <LinkedPayment entry={entry} payment={entry.payment} onChoose={onChoose} />;
}

interface LinkedPaymentProps {
  entry: MonthlyEntryResponse;
  payment: PaymentCandidateResponse;
  onChoose: () => void;
}

function LinkedPayment({ entry, payment, onChoose }: LinkedPaymentProps) {
  const unlink = useUnlinkEntryPayment();
  return (
    <section aria-label="Paga com" className="flex flex-col gap-2 rounded-xl bg-ground px-3 py-2.5">
      <p className="text-xs font-semibold text-muted">Paga com</p>
      <p className="text-sm font-semibold">{payment.displayName}</p>
      <p className="text-xs text-muted">{purchaseDetailsLabel(payment)}</p>
      <div className="flex gap-2">
        <button type="button" onClick={onChoose} className={`${SECONDARY_BUTTON_CLASS} flex-1`}>
          Trocar compra
        </button>
        <button
          type="button"
          disabled={unlink.isPending}
          onClick={() => entry.id && unlink.mutate(entry.id)}
          className={`${SECONDARY_BUTTON_CLASS} flex-1`}
        >
          Remover vínculo
        </button>
      </div>
      <MutationError mutation={unlink} />
    </section>
  );
}

function ChangeActualForm({ entry, onDone }: { entry: MonthlyEntryResponse; onDone: () => void }) {
  const [amount, setAmount] = useState(formatMoneyInput(entry.actualCents ?? entry.expectedCents));
  const settle = useSettleMonthlyEntry();
  const actualCents = parseMoneyInput(amount);

  function save(event: FormEvent) {
    event.preventDefault();
    if (entry.id && actualCents !== null) {
      settle.mutate({ id: entry.id, actualCents }, { onSuccess: onDone });
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <TextField
        label="Valor da conta"
        inputMode="decimal"
        className="font-display tabular-nums"
        value={amount}
        onChange={setAmount}
      />
      <MutationError mutation={settle} />
      <button
        type="submit"
        disabled={actualCents === null || settle.isPending}
        className={PRIMARY_BUTTON_CLASS}
      >
        Salvar valor
      </button>
    </form>
  );
}
