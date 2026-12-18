import { ApiError } from '../../../shared/lib/http-client';
import { categoryErrorMessage } from './category-error-message';

describe('categoryErrorMessage', () => {
  it('explains a duplicated name in Portuguese', () => {
    const error = new ApiError(409, 'CategoryNameAlreadyExistsError', 'exists');

    expect(categoryErrorMessage(error)).toBe('Já existe uma categoria com esse nome.');
  });

  it('explains an invalid name in Portuguese', () => {
    const error = new ApiError(422, 'InvalidCategoryNameError', 'invalid');

    expect(categoryErrorMessage(error)).toBe('O nome precisa ter de 1 a 40 caracteres.');
  });

  it('falls back to a generic message for anything else', () => {
    expect(categoryErrorMessage(new Error('network'))).toBe(
      'Não foi possível salvar. Tente de novo.',
    );
  });
});
