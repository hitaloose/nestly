import type { MonthlyEntryResponse } from '@nestly/shared';
import { CategoryAvatar } from '../../categories/components/CategoryAvatar';

interface BillIdentityProps {
  entry: MonthlyEntryResponse;
  subtitle: string;
  subtitleClassName?: string;
  /** Lets the surrounding item take the bill name as its accessible name. */
  nameId?: string;
}

export function BillIdentity({
  entry,
  subtitle,
  subtitleClassName = 'text-muted',
  nameId,
}: BillIdentityProps) {
  return (
    <>
      <CategoryAvatar name={entry.category.name} color={entry.category.color} />
      <span className="min-w-0 flex-1">
        <span id={nameId} className="block truncate text-sm font-semibold">
          {entry.name}
        </span>
        <span className={`block text-xs ${subtitleClassName}`}>{subtitle}</span>
      </span>
    </>
  );
}
