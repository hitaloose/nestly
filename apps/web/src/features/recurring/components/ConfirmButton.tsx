import { useState } from 'react';
import { FormError } from '../../categories/components/FormError';
import { recurringErrorMessage } from '../lib/recurring-error-message';

interface ConfirmButtonProps {
  label: string;
  /** Tells what the second tap does. */
  confirmLabel: string;
  isPending: boolean;
  error: Error | null;
  onConfirm: () => void;
}

const LINK_BUTTON = 'min-h-touch text-sm font-semibold';

/** For what cannot be undone from the app: it only happens on a second tap. */
export function ConfirmButton(props: ConfirmButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${LINK_BUTTON} text-danger`}
      >
        {props.label}
      </button>
    );
  }
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        disabled={props.isPending}
        onClick={props.onConfirm}
        className={`${LINK_BUTTON} text-danger`}
      >
        {props.confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className={`${LINK_BUTTON} text-muted`}
      >
        Cancelar
      </button>
      <FormError message={props.error ? recurringErrorMessage(props.error) : null} />
    </div>
  );
}
