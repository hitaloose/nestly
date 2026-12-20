import type { CategoryResponse } from '@nestly/shared';
import { useId } from 'react';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import { CategoryAvatar } from './CategoryAvatar';

interface CategoryRowProps {
  category: CategoryResponse;
  subtitle: string | null;
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryRow({ category, subtitle, onSelect }: CategoryRowProps) {
  const nameId = useId();
  const subtitleId = useId();

  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        aria-labelledby={nameId}
        aria-describedby={subtitle ? subtitleId : undefined}
        onClick={() => onSelect(category)}
        className={`flex min-h-12 w-full items-center gap-3 py-1 text-left ${category.archived ? 'opacity-60' : ''}`}
      >
        <CategoryAvatar name={category.name} color={category.color} />
        <span className="min-w-0 flex-1">
          <span id={nameId} className="block truncate text-sm font-semibold">
            {category.name}
          </span>
          {subtitle && (
            <span id={subtitleId} className="block text-xs text-muted">
              {subtitle}
            </span>
          )}
        </span>
        <ChevronRightIcon className="text-muted" />
      </button>
    </li>
  );
}
