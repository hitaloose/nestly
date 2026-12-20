import { CATEGORY_NAME_MAX_LENGTH, type CategoryResponse } from '@nestly/shared';
import { useId, useState, type FormEvent } from 'react';
import { formatMoneyInput, parseMoneyInput } from '../../../shared/lib/money-input';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { useArchiveCategory } from '../hooks/useArchiveCategory';
import { useSaveCategory } from '../hooks/useSaveCategory';
import { useUnarchiveCategory } from '../hooks/useUnarchiveCategory';
import { categoryErrorMessage } from '../lib/category-error-message';
import { ColorPicker } from './ColorPicker';
import { FormError } from './FormError';

interface EditCategorySheetProps {
  category: CategoryResponse;
  /** The limit in force this month; null when it has none. */
  limitCents: number | null;
  onClose: () => void;
}

export function EditCategorySheet({ category, limitCents, onClose }: EditCategorySheetProps) {
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const [limitText, setLimitText] = useState(
    limitCents === null ? '' : formatMoneyInput(limitCents),
  );
  const saveCategory = useSaveCategory();
  const limit = readLimit(limitText);

  function save(event: FormEvent) {
    event.preventDefault();
    const changedLimit = limit.isValid && limit.cents !== limitCents ? limit.cents : undefined;
    saveCategory.mutate(
      { id: category.id, changes: { name, color }, limitCents: changedLimit },
      { onSuccess: onClose },
    );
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
        {!category.archived && <LimitField value={limitText} onChange={setLimitText} />}
        <FormError
          message={saveCategory.isError ? categoryErrorMessage(saveCategory.error) : null}
        />
        <button
          type="submit"
          disabled={name.trim() === '' || !limit.isValid || saveCategory.isPending}
          className="h-11 rounded-xl bg-primary text-sm font-semibold text-white disabled:opacity-50"
        >
          Salvar
        </button>
      </form>
      <ArchiveToggle category={category} onDone={onClose} />
    </BottomSheet>
  );
}

interface LimitInput {
  isValid: boolean;
  cents: number | null;
}

// An empty field means no limit; anything else must be an amount.
function readLimit(text: string): LimitInput {
  if (text.trim() === '') {
    return { isValid: true, cents: null };
  }
  const cents = parseMoneyInput(text);
  return { isValid: cents !== null, cents };
}

function LimitField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const hintId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Limite mensal
        <input
          value={value}
          inputMode="decimal"
          placeholder="Sem limite"
          aria-describedby={hintId}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 rounded-xl border border-border px-3 font-display font-normal tabular-nums"
        />
      </label>
      <span id={hintId} className="text-xs text-muted">
        Vale a partir deste mês.
      </span>
    </div>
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
