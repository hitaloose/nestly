import { YearMonth, type TodaySummaryResponse } from '@nestly/shared';
import { formatWeekdayHeading } from '../../../shared/lib/dates';
import { Page } from '../../../shared/ui/Page';
import { DayPurchasesSection } from '../components/DayPurchasesSection';
import { LastSyncIndicator } from '../components/LastSyncIndicator';
import { CategoryLimitsSection } from '../components/CategoryLimitsSection';
import { TodayHeroCard } from '../components/TodayHeroCard';
import { usePaidBills } from '../hooks/usePaidBills';
import { useTodaySummary } from '../hooks/useTodaySummary';

export function TodayPage() {
  const { data, isPending, isError } = useTodaySummary();

  return (
    <Page
      title="Hoje"
      eyebrow={data && formatWeekdayHeading(data.today.date)}
      headerAside={<LastSyncIndicator />}
    >
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar o resumo do dia.</p>}
      {data && <TodaySummary summary={data} />}
    </Page>
  );
}

function TodaySummary({ summary }: { summary: TodaySummaryResponse }) {
  return (
    <>
      <TodayHeroCard summary={summary} />
      {summary.limits.length > 0 && (
        <CategoryLimitsSection month={YearMonth.parse(summary.month.month)} rows={summary.limits} />
      )}
      <RecentPurchases summary={summary} />
    </>
  );
}

const ALL_PURCHASES_LINK = { to: '/transactions', label: 'Ver todas' };

// Pluggy syncs once a day, so today is often empty and yesterday is the freshest full day.
function RecentPurchases({ summary }: { summary: TodaySummaryResponse }) {
  const { today, yesterday } = summary;
  const paidBills = usePaidBills(today.date, yesterday.date);
  if (today.transactions.length === 0 && yesterday.transactions.length === 0) {
    return <p className="text-sm text-muted">Nenhuma compra hoje nem ontem.</p>;
  }
  return (
    <>
      <DayPurchasesSection
        title="Compras de hoje"
        transactions={today.transactions}
        paidBills={paidBills}
        link={ALL_PURCHASES_LINK}
      />
      <DayPurchasesSection
        title="Compras de ontem"
        transactions={yesterday.transactions}
        paidBills={paidBills}
      />
    </>
  );
}
