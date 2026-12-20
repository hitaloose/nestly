import type { CategoryResponse } from '@nestly/shared';
import { Card } from '../../../shared/ui/Card';
import type { BudgetLimits } from '../../budget/hooks/useBudgetLimits';
import type { LearnedMerchantCounts } from '../hooks/useLearnedMerchantCounts';
import { categorySubtitle } from '../lib/category-subtitle';
import { CategoryRow } from './CategoryRow';

interface CategoryListProps {
  label: string;
  categories: CategoryResponse[];
  learnedMerchantCounts: LearnedMerchantCounts;
  limits: BudgetLimits;
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryList({
  label,
  categories,
  learnedMerchantCounts,
  limits,
  onSelect,
}: CategoryListProps) {
  return (
    <Card>
      <ul aria-label={label}>
        {categories.map((category) => (
          <CategoryRow
            key={category.id}
            category={category}
            subtitle={categorySubtitle({
              archived: category.archived,
              limitCents: limits.get(category.id) ?? null,
              learnedMerchantCount: learnedMerchantCounts.get(category.id) ?? 0,
            })}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </Card>
  );
}
