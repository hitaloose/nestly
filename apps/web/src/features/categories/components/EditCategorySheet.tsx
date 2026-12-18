import { CATEGORY_NAME_MAX_LENGTH, type CategoryResponse } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { useArchiveCategory } from '../hooks/useArchiveCategory';
import { useUnarchiveCategory } from '../hooks/useUnarchiveCategory';
import { useUpdateCategory } from '../hooks/useUpdateCategory';
import { categoryErrorMessage } from '../lib/category-error-message';
import { ColorPicker } from './ColorPicker';
import { FormError } from './FormError';

interface EditCategorySheetProps {
  category: CategoryResponse;
  onClose: () => void;
}

export function EditCategorySheet({ category, onClose }: EditCategorySheetProps) {
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const updateCategory = useUpdateCategory();

  function save(event: FormEvent) {
    event.preventDefault();
    updateCategory.mutate({ id: category.id, changes: { name, color } }, { onSuccess: onClose });
  }

  return (
    <BottomSheet open title="Editar categoria" onClose={onClose}>
      <form onSubmit={save} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Nome
          <input
            value={name}
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
            className="h-11 rounded-xl border border-border px-3 font-normal"
          />
        </label>
        <ColorPicker value={color} onChange={setColor} />
        <FormError
          message={updateCategory.isError ? categoryErrorMessage(updateCategory.error) : null}
        />
        <button
          type="submit"
          disabled={name.trim() === '' || updateCategory.isPending}
          className="h-11 rounded-xl bg-primary text-sm font-semibold text-white disabled:opacity-50"
        >
          Salvar
        </button>
      </form>
      <ArchiveToggle category={category} onDone={onClose} />
    </BottomSheet>
  );
}

interface ArchiveToggleProps {
  category: CategoryResponse;
  onDone: () => void;
}

function ArchiveToggle({ category, onDone }: ArchiveToggleProps) {
  const archiveCategory = useArchiveCategory();
  const unarchiveCategory = useUnarchiveCategory();
  const mutation = category.archived ? unarchiveCategory : archiveCategory;

  return (
    <>
      <button
        type="button"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate(category.id, { onSuccess: onDone })}
        className={`h-11 rounded-xl border border-border text-sm font-semibold ${
          category.archived ? 'text-primary' : 'text-danger'
        }`}
      >
        {category.archived ? 'Reativar' : 'Arquivar'}
      </button>
      <FormError message={mutation.isError ? categoryErrorMessage(mutation.error) : null} />
    </>
  );
}
