import { formatMoney } from '@nestly/shared';

interface MonthSummaryProps {
  totalCents: number;
  count: number;
}

export function MonthSummary({ totalCents, count }: MonthSummaryProps) {
  return (
    <p className="text-[13px] text-muted">
      <span className="font-display text-[15px] font-semibold text-ink tabular-nums">
        {formatMoney(totalCents)}
      </span>{' '}
      em {count} {count === 1 ? 'compra' : 'compras'}
    </p>
  );
}
