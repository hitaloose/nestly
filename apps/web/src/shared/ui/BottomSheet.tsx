import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { CloseIcon } from './icons';

const FOCUSABLE_SELECTOR = 'input, select, textarea, button:not([data-sheet-close])';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      focusFirstField(sheetRef.current);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onKeyDown={closeOnEscape}>
      <div
        data-testid="bottom-sheet-backdrop"
        className="absolute inset-0 bg-ink/40"
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex w-full max-w-md flex-col gap-4 rounded-t-sheet bg-surface px-5 pt-5 pb-[max(env(safe-area-inset-bottom),20px)]"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-display text-xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            data-sheet-close
            aria-label="Fechar"
            onClick={onClose}
            className="-mr-2 flex size-touch items-center justify-center text-muted hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function focusFirstField(sheet: HTMLElement | null) {
  sheet?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
}
