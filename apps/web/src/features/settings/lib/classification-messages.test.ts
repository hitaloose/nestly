import { ApiError } from '../../../shared/lib/http-client';
import {
  classificationErrorMessage,
  describeClassificationResult,
} from './classification-messages';

describe('describeClassificationResult', () => {
  it.each([
    { classified: 0, needsReview: 0, failed: 0, expected: 'Nenhuma compra para classificar' },
    { classified: 1, needsReview: 0, failed: 0, expected: '1 classificada' },
    { classified: 12, needsReview: 2, failed: 0, expected: '12 classificadas · 2 para revisar' },
    { classified: 0, needsReview: 1, failed: 0, expected: '1 para revisar' },
    { classified: 3, needsReview: 0, failed: 20, expected: '3 classificadas · 20 com falha' },
  ])(
    'describes $classified classified, $needsReview to review and $failed failed as "$expected"',
    ({ expected, ...result }) => {
      expect(describeClassificationResult(result)).toBe(expected);
    },
  );
});

describe('classificationErrorMessage', () => {
  it('explains a classification already running', () => {
    expect(
      classificationErrorMessage(new ApiError(409, 'ClassificationAlreadyRunningError', 'running')),
    ).toBe('A classificação já está em andamento.');
  });

  it('falls back to a generic message', () => {
    expect(classificationErrorMessage(new Error('offline'))).toBe(
      'Não foi possível classificar agora. Tente de novo.',
    );
  });
});
