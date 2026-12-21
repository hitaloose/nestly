import { formatMoney, YearMonth, type RecurringExpenseResponse } from '@nestly/shared';
import { useState } from 'react';
import { currentMonthOf } from '../../../shared/lib/dates';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { dueDayLabel, monthLabel } from '../lib/recurring-labels';
import { chargeRecognitionLabel } from '../lib/card-labels';
import { AdjustValueForm } from './AdjustValueForm';
import { DeleteRecurringButton } from './DeleteRecurringButton';
import { EditRegistrationForm } from './EditRegistrationForm';
import { EndRecurringButton } from './EndRecurringButton';
import { ValueHistory } from './ValueHistory';

interface RecurringDetailSheetProps {
  expense: RecurringExpenseResponse;
  onClose: () => void;
}

const KIND_LABELS = { fixed: 'Fixa', estimated: 'Estimada' } as const;

export function RecurringDetailSheet({ expense, onClose }: RecurringDetailSheetProps) {
  const [editing, setEditing] = useState(false);
  const currentMonth = currentMonthOf(new Date());

  return (
    <BottomSheet open title={expense.name} onClose={onClose}>
      <div className="-mt-3 flex max-h-[75dvh] flex-col gap-4 overflow-y-auto">
        <p className="text-[13px] text-muted">{detailSubtitle(expense)}</p>
        {expense.card && (
          <p className="text-[13px] text-muted">{chargeRecognitionLabel(expense.card)}</p>
        )}
        {expense.kind === 'fixed' ? (
          <>
            <ValueHistory expense={expense} currentMonth={currentMonth} />
            <AdjustValueForm expense={expense} currentMonth={currentMonth} />
          </>
        ) : (
          <EstimatedSummary expense={expense} />
        )}
        {editing ? (
          <EditRegistrationForm expense={expense} onDone={() => setEditing(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-touch text-sm font-semibold"
          >
            Editar cadastro
          </button>
        )}
        {canEnd(expense, currentMonth) && (
          <EndRecurringButton expense={expense} currentMonth={currentMonth} />
        )}
        {wasNeverPaid(expense) && <DeleteRecurringButton expense={expense} />}
      </div>
    </BottomSheet>
  );
}

function EstimatedSummary({ expense }: { expense: RecurringExpenseResponse }) {
  const initialCents = expense.valueVersions[0]?.amountCents ?? expense.currentAmountCents;
  return (
    <div className="flex flex-col gap-1.5 rounded-card bg-ground p-3.5 text-[13px] leading-snug">
      <p>
        Média atual{' '}
        <b className="font-display tabular-nums">≈ {formatMoney(expense.currentAmountCents)}</b>{' '}
        (valor inicial {formatMoney(initialCents)}).
      </p>
      <p className="text-muted">
        O valor real de cada mês é acertado em Despesas › Contas do mês, e a média se ajusta
        sozinha.
      </p>
    </div>
  );
}

function detailSubtitle(expense: RecurringExpenseResponse): string {
  const parts = [
    KIND_LABELS[expense.kind],
    expense.category.name,
    `${expense.card ? 'cobra' : 'vence'} ${dueDayLabel(expense.dueDay)}`,
  ];
  if (expense.endMonth) {
    parts.push(`último mês ${monthLabel(expense.endMonth)}`);
  }
  return parts.join(' · ');
}

// A paid bill is history: from then on the expense can only end.
function wasNeverPaid(expense: RecurringExpenseResponse): boolean {
  return expense.recentSettlements.length === 0;
}

// Ending makes the current month the last one; an expense already ending by then has nothing to do.
function canEnd(expense: RecurringExpenseResponse, currentMonth: YearMonth): boolean {
  const hasStarted = !YearMonth.parse(expense.startMonth).isAfter(currentMonth);
  const endsLater =
    expense.endMonth === null || YearMonth.parse(expense.endMonth).isAfter(currentMonth);
  return hasStarted && endsLater;
}
