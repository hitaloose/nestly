import type { RecurringExpenseResponse } from '@nestly/shared';
import { useState } from 'react';
import { currentMonthOf } from '../../../shared/lib/dates';
import { Page, type BackLink } from '../../../shared/ui/Page';
import { MonthlyBillsHint } from '../components/MonthlyBillsHint';
import { NewRecurringSheet } from '../components/NewRecurringSheet';
import { RecurringDetailSheet } from '../components/RecurringDetailSheet';
import { RecurringSection } from '../components/RecurringSection';
import { useRecurringExpenses } from '../hooks/useRecurringExpenses';
import { groupRecurringExpenses } from '../lib/group-recurring';

const BACK_TO_SETTINGS: BackLink = { to: '/settings', label: 'Ajustes' };

export function RecurringPage() {
  const { data: expenses = [], isPending, isError } = useRecurringExpenses();
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = expenses.find((expense) => expense.id === selectedId);
  const groups = groupRecurringExpenses(expenses, currentMonthOf(new Date()));
  const select = (expense: RecurringExpenseResponse) => setSelectedId(expense.id);

  return (
    <Page
      title="Recorrentes"
      backTo={BACK_TO_SETTINGS}
      headerAside={<NewButton onClick={() => setCreating(true)} />}
    >
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar as recorrentes.</p>}
      {!isPending && !isError && expenses.length === 0 && (
        <p className="text-sm text-muted">Nenhuma despesa recorrente cadastrada ainda.</p>
      )}
      <RecurringSection
        title="Fixas · mesmo valor todo mês"
        listLabel="Fixas"
        expenses={groups.fixed}
        onSelect={select}
      />
      <RecurringSection
        title="Estimadas · entram pela média"
        listLabel="Estimadas"
        expenses={groups.estimated}
        onSelect={select}
      />
      <MonthlyBillsHint />
      <RecurringSection
        title="Encerradas"
        listLabel="Encerradas"
        expenses={groups.ended}
        onSelect={select}
      />
      {creating && <NewRecurringSheet onClose={() => setCreating(false)} />}
      {selected && (
        <RecurringDetailSheet
          key={selected.id}
          expense={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </Page>
  );
}

function NewButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 items-center rounded-full bg-primary px-3.5 text-[13px] font-semibold text-white"
    >
      + Nova
    </button>
  );
}
