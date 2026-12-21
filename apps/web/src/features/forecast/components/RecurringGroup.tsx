import { formatMoney, type ForecastRecurringGroupResponse } from '@nestly/shared';
import {
  formatChargeNames,
  formatRecurringCount,
  type ForecastPart,
} from '../lib/describe-forecast';
import { FoldedList, FoldedListLine } from './FoldedList';
import { ForecastGroup } from './ForecastGroup';

const ESTIMATED_PREFIX = '≈ ';

interface RecurringGroupCopy {
  part: ForecastPart;
  /** The accessible name of the open list. */
  listLabel: string;
  /** Goes before each value: estimated ones are an average. */
  amountPrefix: string;
  countSuffix: string;
}

const COPY: Record<'fixed' | 'estimated', RecurringGroupCopy> = {
  fixed: { part: 'fixed', listLabel: 'Contas fixas', amountPrefix: '', countSuffix: '' },
  estimated: {
    part: 'estimated',
    listLabel: 'Contas estimadas',
    amountPrefix: ESTIMATED_PREFIX,
    countSuffix: ', pela média',
  },
};

interface RecurringGroupProps {
  kind: 'fixed' | 'estimated';
  group: ForecastRecurringGroupResponse;
}

/** Fixed or estimated expenses: how many, and each one with its value when unfolded. */
export function RecurringGroup({ kind, group }: RecurringGroupProps) {
  const { part, listLabel, amountPrefix, countSuffix } = COPY[kind];
  const names = group.charges.map(({ name }) => name);
  return (
    <ForecastGroup part={part} amount={`${amountPrefix}${formatMoney(group.totalCents)}`}>
      <FoldedList
        label={listLabel}
        summary={
          <>
            <span className="block font-semibold">
              {formatRecurringCount(names.length)}
              {countSuffix}
            </span>
            <span className="block text-xs text-muted">{formatChargeNames(names)}</span>
          </>
        }
      >
        {group.charges.map((charge, index) => (
          <FoldedListLine
            key={`${charge.name}-${index}`}
            name={charge.name}
            amount={`${amountPrefix}${formatMoney(charge.amountCents)}`}
          />
        ))}
      </FoldedList>
    </ForecastGroup>
  );
}
