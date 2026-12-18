import { Category } from './category';

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

export function sortCategoriesByName(categories: readonly Category[]): Category[] {
  return [...categories].sort((first, second) =>
    collator.compare(first.name.value, second.name.value),
  );
}
