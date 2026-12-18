import type { TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { Page } from '../../../shared/ui/Page';
import { ExpensesNav } from '../components/ExpensesNav';
import { InstitutionFilter } from '../components/InstitutionFilter';
import { MonthSummary } from '../components/MonthSummary';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { TransactionDayGroup } from '../components/TransactionDayGroup';
import { useMonthTransactions } from '../hooks/useMonthTransactions';
import { useSelectedMonth } from '../hooks/useSelectedMonth';
import { groupByDay } from '../lib/group-by-day';
import { institutionsOf } from '../lib/institutions-of';

export function TransactionsPage() {
  const [month, selectMonth] = useSelectedMonth();
  const { data, isPending, isError } = useMonthTransactions(month);
  const [institution, setInstitution] = useState<string | null>(null);
  const all = data?.transactions ?? [];
  const visible = filterByInstitution(all, institution);

  return (
    <Page title="Despesas" headerAside={<MonthSwitcher month={month} onChange={selectMonth} />}>
      <MonthSummary totalCents={sumAmounts(visible)} count={visible.length} />
      <ExpensesNav />
      <InstitutionFilter
        institutions={institutionsOf(all)}
        selected={institution}
        onSelect={setInstitution}
      />
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar as compras.</p>}
      {data && all.length === 0 && <p className="text-sm text-muted">Nenhuma compra neste mês.</p>}
      <TransactionDays transactions={visible} />
    </Page>
  );
}

function TransactionDays({ transactions }: { transactions: readonly TransactionResponse[] }) {
  const now = new Date();
  return groupByDay(transactions).map((day) => (
    <TransactionDayGroup key={day.date} day={day} now={now} />
  ));
}

function filterByInstitution(
  transactions: readonly TransactionResponse[],
  institution: string | null,
): TransactionResponse[] {
  if (institution === null) {
    return [...transactions];
  }
  return transactions.filter((transaction) => transaction.institution === institution);
}

function sumAmounts(transactions: readonly TransactionResponse[]): number {
  return transactions.reduce((total, transaction) => total + transaction.amountCents, 0);
}
