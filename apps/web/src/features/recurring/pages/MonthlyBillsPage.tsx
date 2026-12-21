import type { MonthlyEntryListResponse, MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { localDateOf } from '../../../shared/lib/dates';
import { useSelectedMonth } from '../../../shared/lib/useSelectedMonth';
import { ExpensesNav } from '../../../shared/ui/ExpensesNav';
import { MonthSwitcher } from '../../../shared/ui/MonthSwitcher';
import { Page } from '../../../shared/ui/Page';
import { AwaitingBills } from '../components/AwaitingBills';
import { BillsList } from '../components/BillsList';
import { BillsSummary } from '../components/BillsSummary';
import { ForecastBillRow } from '../components/ForecastBillRow';
import { OpenBillCard } from '../components/OpenBillCard';
import { SettledBillRow } from '../components/SettledBillRow';
import { SettledBillSheet } from '../components/SettledBillSheet';
import { useMonthlyEntries } from '../hooks/useMonthlyEntries';

export function MonthlyBillsPage() {
  const [month, selectMonth] = useSelectedMonth();
  const { data, isPending, isError } = useMonthlyEntries(month);

  return (
    <Page title="Despesas" headerAside={<MonthSwitcher month={month} onChange={selectMonth} />}>
      {data && <BillsSummary month={data} />}
      <ExpensesNav hasBillsToSettle={(data?.openCount ?? 0) > 0} />
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar as contas.</p>}
      {data && <MonthBills month={month} bills={data} />}
      <Link
        to="/settings/recurring"
        className="flex min-h-8 items-center self-start text-[13px] font-semibold text-primary"
      >
        Gerenciar recorrentes ›
      </Link>
    </Page>
  );
}

interface MonthBillsProps {
  month: YearMonth;
  bills: MonthlyEntryListResponse;
}

function MonthBills({ month, bills }: MonthBillsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const today = localDateOf(new Date());
  const { entries } = bills;
  const selected = entries.find((entry) => entry.id !== null && entry.id === selectedId);
  const awaiting = entries.filter((entry) => entry.awaitingCharge);
  const open = entries.filter(
    (entry) => !entry.projected && !entry.awaitingCharge && entry.status === 'open',
  );
  const settled = entries.filter((entry) => entry.status === 'settled');
  const projected = entries.filter((entry) => entry.projected);
  const select = (entry: MonthlyEntryResponse) => setSelectedId(entry.id);

  if (entries.length === 0) {
    return <p className="text-sm text-muted">Nenhuma conta neste mês.</p>;
  }
  return (
    <>
      {projected.length > 0 && (
        <>
          <p className="text-[13px] text-muted">Previsão: estes valores ainda podem mudar.</p>
          <BillsList title="Previstas" carded>
            {projected.map((entry) => (
              <ForecastBillRow key={entry.recurringExpenseId} entry={entry} today={today} />
            ))}
          </BillsList>
        </>
      )}
      {open.length > 0 && (
        <BillsList title="Para acertar">
          {open.map((entry) => (
            <OpenBillCard
              key={entry.recurringExpenseId}
              entry={entry}
              month={month}
              today={today}
            />
          ))}
        </BillsList>
      )}
      <AwaitingBills entries={awaiting} month={month} today={today} />
      {settled.length > 0 && (
        <BillsList title="Já definidas" carded>
          {settled.map((entry) => (
            <SettledBillRow
              key={entry.recurringExpenseId}
              entry={entry}
              today={today}
              onSelect={select}
            />
          ))}
        </BillsList>
      )}
      {selected && (
        <SettledBillSheet
          key={selected.id}
          entry={selected}
          month={month}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}
