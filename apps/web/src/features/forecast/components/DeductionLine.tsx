import { formatMoney, type ForecastDeductionResponse } from '@nestly/shared';
import { formatDeductedPurchases } from '../lib/describe-forecast';

const MINUS_PREFIX = '− ';

interface DeductionLineProps {
  title: string;
  deduction: ForecastDeductionResponse;
}

/** Purchases inside the bills above that do not add to the month. */
export function DeductionLine({ title, deduction }: DeductionLineProps) {
  if (deduction.count === 0) {
    return null;
  }
  return (
    <li className="flex items-center justify-between gap-3 border-b border-divider py-2 pl-3 text-sm text-muted last:border-b-0">
      <span className="min-w-0">
        <span className="block">{title}</span>
        <span className="block text-xs">{formatDeductedPurchases(deduction.count)}</span>
      </span>
      <span className="flex-none font-display tabular-nums">
        {MINUS_PREFIX}
        {formatMoney(deduction.totalCents)}
      </span>
    </li>
  );
}
