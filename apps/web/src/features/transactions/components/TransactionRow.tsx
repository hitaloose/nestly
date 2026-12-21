import { formatMoney, type TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { CategoryAvatar } from '../../categories/components/CategoryAvatar';
import { describeTransaction } from '../lib/describe-transaction';
import { needsReview } from '../lib/transaction-filter';
import { ReviewPanel } from './ReviewPanel';
import { TransactionSheet } from './TransactionSheet';
import { UnclassifiedAvatar } from './UnclassifiedAvatar';

interface TransactionRowProps {
  transaction: TransactionResponse;
  /** The monthly bill this purchase paid, if it was linked to one. */
  paidBillName: string | null;
}

export function TransactionRow({ transaction, paidBillName }: TransactionRowProps) {
  if (needsReview(transaction)) {
    return (
      <li className="-mx-3.5 border-b border-divider bg-[#FFF8F3] px-3.5 last:rounded-b-card last:border-b-0">
        <TransactionButton transaction={transaction} paidBillName={paidBillName} />
        <ReviewPanel transaction={transaction} />
      </li>
    );
  }
  return (
    <li className="border-b border-divider last:border-b-0">
      <TransactionButton transaction={transaction} paidBillName={paidBillName} />
    </li>
  );
}

function TransactionButton({ transaction, paidBillName }: TransactionRowProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="w-full py-2.5 text-left">
        <TransactionSummary transaction={transaction} paidBillName={paidBillName} />
      </button>
      {isOpen && (
        <TransactionSheet
          transaction={transaction}
          paidBillName={paidBillName}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

function TransactionSummary({ transaction, paidBillName }: TransactionRowProps) {
  const { category, displayName, amountCents, ignored } = transaction;
  const isRefund = amountCents < 0 && !ignored;
  const isUnsure = needsReview(transaction);
  const struckThrough = ignored ? 'text-muted line-through' : '';

  return (
    <div className="flex min-h-touch items-center gap-3">
      {category && !isUnsure ? (
        <CategoryAvatar name={category.name} color={category.color} />
      ) : (
        <UnclassifiedAvatar />
      )}
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${struckThrough}`}>{displayName}</p>
        <p className={`truncate text-xs ${isUnsure ? 'font-semibold text-danger' : 'text-muted'}`}>
          {describeTransaction(transaction, paidBillName)}
        </p>
      </div>
      <span
        className={`font-display text-[15px] font-semibold tabular-nums ${isRefund ? 'text-success' : ''} ${struckThrough}`}
      >
        {formatMoney(amountCents)}
      </span>
    </div>
  );
}
