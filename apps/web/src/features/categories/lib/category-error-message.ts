import { CATEGORY_NAME_MAX_LENGTH } from '@nestly/shared';
import { ApiError } from '../../../shared/lib/http-client';

const GENERIC_MESSAGE = 'Não foi possível salvar. Tente de novo.';

const MESSAGES_BY_ERROR: Record<string, string> = {
  CategoryNameAlreadyExistsError: 'Já existe uma categoria com esse nome.',
  InvalidCategoryNameError: `O nome precisa ter de 1 a ${CATEGORY_NAME_MAX_LENGTH} caracteres.`,
  InvalidCategoryColorError: 'Escolha uma das cores da lista.',
  CategoryNotFoundError: 'Essa categoria não existe mais.',
};

export function categoryErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return MESSAGES_BY_ERROR[error.error] ?? GENERIC_MESSAGE;
  }
  return GENERIC_MESSAGE;
}
