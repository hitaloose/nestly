import type { CategoryResponse } from '@nestly/shared';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import { learnedMerchantsLabel } from '../lib/learned-merchants-label';
import { CategoryAvatar } from './CategoryAvatar';

interface CategoryRowProps {
  category: CategoryResponse;
  learnedMerchantCount: number;
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryRow({ category, learnedMerchantCount, onSelect }: CategoryRowProps) {
  const subtitle = learnedMerchantsLabel(learnedMerchantCount);

  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        onClick={() => onSelect(category)}
        className={`flex min-h-12 w-full items-center gap-3 py-1 text-left ${category.archived ? 'opacity-60' : ''}`}
      >
        <CategoryAvatar name={category.name} color={category.color} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{category.name}</span>
          {subtitle && <span className="block text-xs text-muted">{subtitle}</span>}
        </span>
        <ChevronRightIcon className="text-muted" />
      </button>
    </li>
  );
}
