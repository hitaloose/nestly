import type { CategoryResponse } from '@nestly/shared';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import { CategoryAvatar } from './CategoryAvatar';

interface CategoryRowProps {
  category: CategoryResponse;
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryRow({ category, onSelect }: CategoryRowProps) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        onClick={() => onSelect(category)}
        className={`flex min-h-12 w-full items-center gap-3 py-1 text-left ${category.archived ? 'opacity-60' : ''}`}
      >
        <CategoryAvatar name={category.name} color={category.color} />
        <span className="flex-1 text-sm font-semibold">{category.name}</span>
        <ChevronRightIcon className="text-muted" />
      </button>
    </li>
  );
}
