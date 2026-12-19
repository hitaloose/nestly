import type { CategoryResponse } from '@nestly/shared';
import { Card } from '../../../shared/ui/Card';
import type { LearnedMerchantCounts } from '../hooks/useLearnedMerchantCounts';
import { CategoryRow } from './CategoryRow';

interface CategoryListProps {
  label: string;
  categories: CategoryResponse[];
  learnedMerchantCounts: LearnedMerchantCounts;
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryList({
  label,
  categories,
  learnedMerchantCounts,
  onSelect,
}: CategoryListProps) {
  return (
    <Card>
      <ul aria-label={label}>
        {categories.map((category) => (
          <CategoryRow
            key={category.id}
            category={category}
            learnedMerchantCount={learnedMerchantCounts.get(category.id) ?? 0}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </Card>
  );
}
