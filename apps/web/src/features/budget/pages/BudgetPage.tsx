import { YearMonth, type MonthBudgetResponse } from '@nestly/shared';
import { Link } from 'react-router';
import { useSelectedMonth } from '../../../shared/lib/useSelectedMonth';
import { MonthSwitcher } from '../../../shared/ui/MonthSwitcher';
import { Page } from '../../../shared/ui/Page';
import { BudgetSection } from '../components/BudgetSection';
import { BudgetSummaryCard } from '../components/BudgetSummaryCard';
import { CategoryBudgetRow, UncategorizedRow } from '../components/CategoryBudgetRow';
import { useMonthBudget } from '../hooks/useMonthBudget';
import { categorySpendingPath, uncategorizedSpendingPath } from '../lib/category-spending-path';

export function BudgetPage() {
  const [month, selectMonth] = useSelectedMonth();
  const { data, isPending, isError } = useMonthBudget(month);

  return (
    <Page title="Orçamento" headerAside={<MonthSwitcher month={month} onChange={selectMonth} />}>
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar o orçamento.</p>}
      {data && <MonthBudget budget={data} />}
      <Link
        to="/settings/categories"
        className="flex min-h-8 items-center self-start text-[13px] font-semibold text-primary"
      >
        Editar limites ›
      </Link>
    </Page>
  );
}

function MonthBudget({ budget }: { budget: MonthBudgetResponse }) {
  const month = YearMonth.parse(budget.month);
  const hasUnlimited = budget.unlimited.length > 0 || budget.uncategorizedCents !== 0;
  if (budget.limited.length === 0 && !hasUnlimited) {
    return <p className="text-sm text-muted">Nenhum limite nem gasto neste mês.</p>;
  }
  return (
    <>
      <BudgetSummaryCard budget={budget} />
      {budget.limited.length > 0 && (
        <BudgetSection title="Com limite">
          {budget.limited.map((row) => (
            <CategoryBudgetRow
              key={row.category.id}
              row={row}
              to={categorySpendingPath(row.category.id, month)}
            />
          ))}
        </BudgetSection>
      )}
      {hasUnlimited && (
        <BudgetSection title="Sem limite">
          {budget.unlimited.map((row) => (
            <CategoryBudgetRow
              key={row.category.id}
              row={row}
              to={categorySpendingPath(row.category.id, month)}
            />
          ))}
          {budget.uncategorizedCents !== 0 && (
            <UncategorizedRow
              cents={budget.uncategorizedCents}
              to={uncategorizedSpendingPath(month)}
            />
          )}
        </BudgetSection>
      )}
    </>
  );
}
