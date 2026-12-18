import type { CategoryResponse } from '@nestly/shared';
import { Card } from '../../../shared/ui/Card';
import { CategoryRow } from './CategoryRow';

interface CategoryListProps {
  label: string;
  categories: CategoryResponse[];
  onSelect: (category: CategoryResponse) => void;
}

export function CategoryList({ label, categories, onSelect }: CategoryListProps) {
  return (
    <Card>
      <ul aria-label={label}>
        {categories.map((category) => (
          <CategoryRow key={category.id} category={category} onSelect={onSelect} />
        ))}
      </ul>
    </Card>
  );
}
