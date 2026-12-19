import type { TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { FormError } from '../../categories/components/FormError';
import { useCategorizeTransaction } from '../hooks/useCategorizeTransaction';
import { categorizeErrorMessage } from '../lib/categorize-error-message';
import { CategorizeTransactionSheet } from './CategorizeTransactionSheet';
import { RememberMerchantCheckbox } from './RememberMerchantCheckbox';

const SUGGESTION_CHIP =
  'h-[30px] rounded-chip border border-border bg-surface px-3 text-xs font-semibold text-ink';

interface ReviewPanelProps {
  transaction: TransactionResponse;
}

// Teaching the merchant is the point of reviewing, so "use always" starts checked here.
export function ReviewPanel({ transaction }: ReviewPanelProps) {
  const categorize = useCategorizeTransaction();
  const [remember, setRemember] = useState(true);
  const [pickingOther, setPickingOther] = useState(false);

  function choose(categoryId: string) {
    categorize.mutate({ transactionId: transaction.id, categoryId, rememberMerchant: remember });
  }

  return (
    <div className="flex flex-col gap-1 pb-1">
      <div role="group" aria-label="Sugestões de categoria" className="flex flex-wrap gap-1.5">
        {transaction.suggestedCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            disabled={categorize.isPending}
            onClick={() => choose(category.id)}
            className={SUGGESTION_CHIP}
          >
            {category.name}
          </button>
        ))}
        <button type="button" onClick={() => setPickingOther(true)} className={SUGGESTION_CHIP}>
          Outra…
        </button>
      </div>
      <RememberMerchantCheckbox
        merchantName={transaction.displayName}
        checked={remember}
        onChange={setRemember}
      />
      <FormError message={categorize.isError ? categorizeErrorMessage(categorize.error) : null} />
      {pickingOther && (
        <CategorizeTransactionSheet
          transaction={transaction}
          rememberByDefault={remember}
          onClose={() => setPickingOther(false)}
        />
      )}
    </div>
  );
}
