import type { TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { Page } from '../../../shared/ui/Page';
import { useMonthlyEntries } from '../../recurring/hooks/useMonthlyEntries';
import { ExpensesNav } from '../../../shared/ui/ExpensesNav';
import { MonthSummary } from '../components/MonthSummary';
import { MonthSwitcher } from '../../../shared/ui/MonthSwitcher';
import { TransactionDayGroup } from '../components/TransactionDayGroup';
import { TransactionFilterChips } from '../components/TransactionFilterChips';
import { useMonthTransactions } from '../hooks/useMonthTransactions';
import { useSelectedMonth } from '../../../shared/lib/useSelectedMonth';
import { groupByDay } from '../lib/group-by-day';
import { institutionsOf } from '../lib/institutions-of';
import {
  ALL_TRANSACTIONS,
  countNeedingReview,
  filterTransactions,
  type TransactionFilter,
} from '../lib/transaction-filter';

export function TransactionsPage() {
  const [month, selectMonth] = useSelectedMonth();
  const { data, isPending, isError } = useMonthTransactions(month);
  const { data: bills } = useMonthlyEntries(month);
  const [filter, setFilter] = useState<TransactionFilter>(ALL_TRANSACTIONS);
  const all = data?.transactions ?? [];
  const visible = filterTransactions(all, filter);

  return (
    <Page title="Despesas" headerAside={<MonthSwitcher month={month} onChange={selectMonth} />}>
      <MonthSummary totalCents={sumAmounts(visible)} count={visible.length} />
      <ExpensesNav hasBillsToSettle={(bills?.openCount ?? 0) > 0} />
      <TransactionFilterChips
        institutions={institutionsOf(all)}
        reviewCount={countNeedingReview(all)}
        selected={filter}
        onSelect={setFilter}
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

function sumAmounts(transactions: readonly TransactionResponse[]): number {
  return transactions.reduce((total, transaction) => total + transaction.amountCents, 0);
}
