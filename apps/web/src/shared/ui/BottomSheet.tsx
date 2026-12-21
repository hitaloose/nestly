import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { CloseIcon } from './icons';

const FOCUSABLE_SELECTOR = 'input, select, textarea, button:not([data-sheet-close])';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Stays under the title, always in sight, while the body scrolls on its own. */
  header?: ReactNode;
  children: ReactNode;
}

export function BottomSheet({ open, title, onClose, header, children }: BottomSheetProps) {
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
        className={`relative flex w-full max-w-md flex-col gap-4 rounded-t-sheet bg-surface px-5 pt-5 pb-[max(env(safe-area-inset-bottom),20px)] ${header ? 'max-h-[90dvh]' : ''}`}
      >
        <div className="flex shrink-0 items-center justify-between">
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
        {header ? (
          <>
            <div className="shrink-0">{header}</div>
            <div className="-mx-5 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5">
              {children}
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function focusFirstField(sheet: HTMLElement | null) {
  sheet?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
}
