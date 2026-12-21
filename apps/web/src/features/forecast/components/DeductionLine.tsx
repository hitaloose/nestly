import { formatMoney, type ForecastDeductionResponse } from '@nestly/shared';
import { formatDeductedPurchases } from '../lib/describe-forecast';
import { ForecastLine } from './ForecastLine';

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
    <ForecastLine
      part="cards"
      title={title}
      subtitle={formatDeductedPurchases(deduction.count)}
      amount={`${MINUS_PREFIX}${formatMoney(deduction.totalCents)}`}
    />
  );
}
