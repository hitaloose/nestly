import { ApiError } from '../../../shared/lib/http-client';

const GENERIC_MESSAGE = 'Não foi possível salvar. Tente de novo.';

const MESSAGES_BY_ERROR: Record<string, string> = {
  InactiveCategoryError: 'Essa categoria foi arquivada. Escolha outra.',
  TransactionNotFoundError: 'Essa compra não existe mais.',
};

export function categorizeErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return MESSAGES_BY_ERROR[error.error] ?? GENERIC_MESSAGE;
  }
  return GENERIC_MESSAGE;
}
