import { formatMoney, type TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { CategoryAvatar } from '../../categories/components/CategoryAvatar';
import { classificationLabel } from '../lib/describe-transaction';
import { purchaseDetailsOf } from '../lib/purchase-details';
import { CategorizeTransactionSheet } from './CategorizeTransactionSheet';
import { SpendingToggleButton } from './SpendingToggleButton';
import { UnclassifiedAvatar } from './UnclassifiedAvatar';

interface TransactionSheetProps {
  transaction: TransactionResponse;
  paidBillName: string | null;
  onClose: () => void;
}

/** Everything known about a purchase; changing its category takes over the sheet. */
export function TransactionSheet({ transaction, paidBillName, onClose }: TransactionSheetProps) {
  const [choosingCategory, setChoosingCategory] = useState(false);

  // A one-off change should not teach the merchant by default.
  if (choosingCategory) {
    return (
      <CategorizeTransactionSheet
        transaction={transaction}
        rememberByDefault={false}
        onClose={onClose}
      />
    );
  }
  return (
    <BottomSheet
      open
      title={transaction.displayName}
      onClose={onClose}
      header={
        <p className="font-display text-[28px] leading-tight font-semibold tabular-nums">
          {formatMoney(transaction.amountCents)}
        </p>
      }
    >
      <CurrentCategory transaction={transaction} onChange={() => setChoosingCategory(true)} />
      <PurchaseDetails transaction={transaction} paidBillName={paidBillName} />
      <SpendingToggleButton transaction={transaction} onDone={onClose} />
    </BottomSheet>
  );
}

interface CurrentCategoryProps {
  transaction: TransactionResponse;
  onChange: () => void;
}

function CurrentCategory({ transaction, onChange }: CurrentCategoryProps) {
  const { category, classificationStatus } = transaction;
  return (
    <div className="flex min-h-touch items-center gap-3">
      {category && classificationStatus !== 'needs_review' ? (
        <CategoryAvatar name={category.name} color={category.color} />
      ) : (
        <UnclassifiedAvatar />
      )}
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
        {classificationLabel(transaction)}
      </span>
      <button
        type="button"
        onClick={onChange}
        className="-mr-2 min-h-touch px-2 text-sm font-semibold text-primary"
      >
        Trocar
      </button>
    </div>
  );
}

type PurchaseDetailsProps = Pick<TransactionSheetProps, 'transaction' | 'paidBillName'>;

function PurchaseDetails({ transaction, paidBillName }: PurchaseDetailsProps) {
  return (
    <dl className="border-t border-divider text-sm">
      {purchaseDetailsOf(transaction, paidBillName).map(({ label, value }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 border-b border-divider py-2.5"
        >
          <dt className="flex-none text-muted">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
