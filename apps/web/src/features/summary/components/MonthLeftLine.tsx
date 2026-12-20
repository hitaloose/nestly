import type { MonthOutlookResponse } from '@nestly/shared';
import { describeMonthLeft } from '../lib/describe-month-left';

// Danger text has no contrast on the primary card, so going over the plan gets a soft chip.
export function MonthLeftLine({ month }: { month: MonthOutlookResponse }) {
  const { text, isOver } = describeMonthLeft(month);
  if (isOver) {
    return (
      <p className="self-start rounded-md bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
        {text}
      </p>
    );
  }
  return <p className="text-xs text-[#CFE5E0]">{text}</p>;
}
