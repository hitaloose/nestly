import { CATEGORY_COLORS, CATEGORY_NAME_MAX_LENGTH } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { Card } from '../../../shared/ui/Card';
import { useCreateCategory } from '../hooks/useCreateCategory';
import { categoryErrorMessage } from '../lib/category-error-message';
import { ColorPicker } from './ColorPicker';
import { FormError } from './FormError';

const DEFAULT_COLOR = CATEGORY_COLORS[0]?.hex ?? '';

export function NewCategoryForm() {
  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const createCategory = useCreateCategory();

  function submit(event: FormEvent) {
    event.preventDefault();
    createCategory.mutate({ name, color }, { onSuccess: () => setName('') });
  }

  return (
    <Card className="py-3">
      <form
        onSubmit={submit}
        className="flex flex-col gap-2.5"
        aria-labelledby="new-category-title"
      >
        <h2
          id="new-category-title"
          className="text-xs font-semibold tracking-wider text-muted uppercase"
        >
          Nova categoria
        </h2>
        <div className="flex gap-2">
          <label htmlFor="new-category-name" className="sr-only">
            Nome da categoria
          </label>
          <input
            id="new-category-name"
            value={name}
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome, ex.: Farmácia"
            className="h-11 min-w-0 flex-1 rounded-xl border border-border px-3 text-sm"
          />
          <button
            type="submit"
            disabled={name.trim() === '' || createCategory.isPending}
            className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            Criar
          </button>
        </div>
        <ColorPicker value={color} onChange={setColor} />
        <FormError
          message={createCategory.isError ? categoryErrorMessage(createCategory.error) : null}
        />
      </form>
    </Card>
  );
}
