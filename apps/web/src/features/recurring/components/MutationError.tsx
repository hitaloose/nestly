import { FormError } from '../../categories/components/FormError';
import { recurringErrorMessage } from '../lib/recurring-error-message';

interface MutationErrorProps {
  mutation: { isError: boolean; error: unknown };
}

export function MutationError({ mutation }: MutationErrorProps) {
  return <FormError message={mutation.isError ? recurringErrorMessage(mutation.error) : null} />;
}
