import { formatMoney, type TransactionResponse } from '@nestly/shared';
import { CategoryAvatar } from '../../categories/components/CategoryAvatar';
import { describeTransaction } from '../lib/describe-transaction';
import { UnclassifiedAvatar } from './UnclassifiedAvatar';

interface TransactionRowProps {
  transaction: TransactionResponse;
}

export function TransactionRow({ transaction }: TransactionRowProps) {
  const { category, displayName, amountCents } = transaction;
  const isRefund = amountCents < 0;

  return (
    <li className="flex items-center gap-3 border-b border-divider py-2.5 last:border-b-0">
      {category ? (
        <CategoryAvatar name={category.name} color={category.color} />
      ) : (
        <UnclassifiedAvatar />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{displayName}</p>
        <p className="truncate text-xs text-muted">{describeTransaction(transaction)}</p>
      </div>
      <span
        className={`font-display text-[15px] font-semibold tabular-nums ${isRefund ? 'text-success' : ''}`}
      >
        {formatMoney(amountCents)}
      </span>
    </li>
  );
}
