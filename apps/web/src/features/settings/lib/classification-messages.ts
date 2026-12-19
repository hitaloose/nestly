import type { ClassificationRunResponse } from '@nestly/shared';
import { ApiError } from '../../../shared/lib/http-client';

const ALREADY_RUNNING_ERROR = 'ClassificationAlreadyRunningError';

/** "12 classificadas · 2 para revisar · 1 com falha", or "Nenhuma compra para classificar". */
export function describeClassificationResult({
  classified,
  needsReview,
  failed,
}: ClassificationRunResponse): string {
  const parts = [
    classified > 0 ? `${classified} ${classified === 1 ? 'classificada' : 'classificadas'}` : null,
    needsReview > 0 ? `${needsReview} para revisar` : null,
    failed > 0 ? `${failed} com falha` : null,
  ].filter((part) => part !== null);
  return parts.length > 0 ? parts.join(' · ') : 'Nenhuma compra para classificar';
}

export function classificationErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.error === ALREADY_RUNNING_ERROR) {
    return 'A classificação já está em andamento.';
  }
  return 'Não foi possível classificar agora. Tente de novo.';
}
