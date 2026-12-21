import type { CategorySpendingResponse } from '@nestly/shared';
import { useParams } from 'react-router';
import { useSelectedMonth } from '../../../shared/lib/useSelectedMonth';
import { MonthSwitcher } from '../../../shared/ui/MonthSwitcher';
import { Page } from '../../../shared/ui/Page';
import { TransactionDayGroup } from '../../transactions/components/TransactionDayGroup';
import { groupByDay } from '../../transactions/lib/group-by-day';
import { CategoryBills } from '../components/CategoryBills';
import { CategoryTotalCard } from '../components/CategoryTotalCard';
import { useCategorySpending } from '../hooks/useCategorySpending';

const UNCATEGORIZED_TITLE = 'Sem categoria';
const LOADING_TITLE = 'Categoria';

// Purchases that paid a bill are listed through the bill, so none here has a bill to name.
const NO_PAID_BILLS: ReadonlyMap<string, string> = new Map();

/** What makes up the total the budget shows for a category, or for purchases without one. */
export function CategorySpendingPage() {
  const { categoryId = null } = useParams();
  const [month, selectMonth] = useSelectedMonth();
  const { data, isPending, isError } = useCategorySpending(categoryId, month);
  const categoryName = data?.category?.name ?? LOADING_TITLE;

  return (
    <Page
      title={categoryId === null ? UNCATEGORIZED_TITLE : categoryName}
      backTo={{ to: `/budget?month=${month.toString()}`, label: 'Orçamento' }}
      headerAside={<MonthSwitcher month={month} onChange={selectMonth} />}
    >
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar os lançamentos.</p>}
      {data && <CategorySpending spending={data} />}
    </Page>
  );
}

function CategorySpending({ spending }: { spending: CategorySpendingResponse }) {
  const { month, bills, purchases } = spending;
  const now = new Date();
  return (
    <>
      <CategoryTotalCard spending={spending} />
      {bills.length === 0 && purchases.length === 0 && (
        <p className="text-sm text-muted">Nenhum lançamento neste mês.</p>
      )}
      {bills.length > 0 && <CategoryBills month={month} bills={bills} />}
      {groupByDay(purchases).map((day) => (
        <TransactionDayGroup key={day.date} day={day} now={now} paidBills={NO_PAID_BILLS} />
      ))}
    </>
  );
}
