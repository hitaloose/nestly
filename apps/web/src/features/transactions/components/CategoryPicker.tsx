import type { TransactionResponse } from '@nestly/shared';
import { useState } from 'react';
import { CategoryAvatar } from '../../categories/components/CategoryAvatar';
import { FormError } from '../../categories/components/FormError';
import { useCategories } from '../../categories/hooks/useCategories';
import { useCategorizeTransaction } from '../hooks/useCategorizeTransaction';
import { categorizeErrorMessage } from '../lib/categorize-error-message';
import { RememberMerchantCheckbox } from './RememberMerchantCheckbox';

interface CategoryPickerProps {
  transaction: TransactionResponse;
  rememberByDefault: boolean;
  onDone: () => void;
}

/** Every active category to choose from, and whether to teach the merchant. */
export function CategoryPicker({ transaction, rememberByDefault, onDone }: CategoryPickerProps) {
  const { data: categories = [] } = useCategories();
  const categorize = useCategorizeTransaction();
  const [remember, setRemember] = useState(rememberByDefault);
  const active = categories.filter((category) => !category.archived);

  function choose(categoryId: string) {
    categorize.mutate(
      { transactionId: transaction.id, categoryId, rememberMerchant: remember },
      { onSuccess: onDone },
    );
  }

  return (
    <>
      <RememberMerchantCheckbox
        merchantName={transaction.displayName}
        checked={remember}
        onChange={setRemember}
      />
      <ul className="-mx-1 flex max-h-[50dvh] flex-col overflow-y-auto">
        {active.map((category) => (
          <li key={category.id}>
            <button
              type="button"
              aria-pressed={transaction.category?.id === category.id}
              disabled={categorize.isPending}
              onClick={() => choose(category.id)}
              className="flex min-h-12 w-full items-center gap-3 rounded-card px-1 text-left text-sm font-semibold aria-pressed:bg-primary-soft"
            >
              <CategoryAvatar name={category.name} color={category.color} />
              {category.name}
            </button>
          </li>
        ))}
      </ul>
      <FormError message={categorize.isError ? categorizeErrorMessage(categorize.error) : null} />
    </>
  );
}
