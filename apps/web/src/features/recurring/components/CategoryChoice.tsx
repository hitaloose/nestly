import { Chip } from '../../../shared/ui/Chip';
import { useCategories } from '../../categories/hooks/useCategories';

interface CategoryChoiceProps {
  value: string | null;
  onChange: (categoryId: string) => void;
}

/** Only active categories can be chosen for a recurring expense. */
export function CategoryChoice({ value, onChange }: CategoryChoiceProps) {
  const { data: categories = [] } = useCategories();
  const active = categories.filter((category) => !category.archived);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">Categoria</span>
      <div className="flex flex-wrap gap-2">
        {active.map((category) => (
          <Chip
            key={category.id}
            selected={category.id === value}
            onClick={() => onChange(category.id)}
          >
            {category.name}
          </Chip>
        ))}
      </div>
    </div>
  );
}
