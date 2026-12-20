import { formatMoney, type TodaySummaryResponse, YearMonth } from '@nestly/shared';
import { formatMonthName } from '../../../shared/lib/dates';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { countPurchases, describeDayPurchases } from '../lib/describe-day-purchases';
import { MonthLeftLine } from './MonthLeftLine';

const FULL_PERCENTAGE = 100;

export function TodayHeroCard({ summary }: { summary: TodaySummaryResponse }) {
  const { today, yesterday } = summary;
  return (
    <section
      aria-label="Gasto hoje"
      className="flex flex-col gap-3.5 rounded-[20px] bg-primary px-5 py-[18px] text-white"
    >
      <div>
        <p className="text-[13px] text-[#CFE5E0]">Gasto hoje</p>
        <p className="mt-0.5 font-display text-[40px] leading-tight font-semibold tabular-nums">
          {formatMoney(today.totalCents)}
        </p>
        <p className="mt-1 text-[13px] text-[#CFE5E0]">
          {describeDayPurchases(today.transactions)}
        </p>
        <p className="mt-0.5 text-[13px] text-[#CFE5E0]">
          Ontem: {formatMoney(yesterday.totalCents)} ·{' '}
          {countPurchases(yesterday.transactions.length)}
        </p>
      </div>
      <MonthProgress month={summary.month} />
    </section>
  );
}

function MonthProgress({ month }: { month: TodaySummaryResponse['month'] }) {
  const monthName = formatMonthName(YearMonth.parse(month.month));
  const hasPlan = month.plannedCents > 0;
  return (
    <div className="flex flex-col gap-2 border-t border-white/20 pt-3">
      <div className="flex justify-between gap-3 text-[13px]">
        <span className="capitalize">{monthName}</span>
        <span className="font-display font-semibold tabular-nums">
          {formatMoney(month.spentCents)}
          <span className="font-medium text-[#CFE5E0]">
            {hasPlan ? ` de ${formatMoney(month.plannedCents)}` : ' gastos'}
          </span>
        </span>
      </div>
      {hasPlan && (
        <>
          <ProgressBar
            label={`Gasto de ${monthName}`}
            percentage={(month.spentCents / month.plannedCents) * FULL_PERCENTAGE}
            tone="inverse"
          />
          <MonthLeftLine month={month} />
        </>
      )}
    </div>
  );
}
