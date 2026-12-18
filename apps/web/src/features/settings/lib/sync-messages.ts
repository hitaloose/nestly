import type { SyncResultResponse } from '@nestly/shared';
import { ApiError } from '../../../shared/lib/http-client';

const ALREADY_RUNNING_ERROR = 'SyncAlreadyRunningError';

/** "3 novas · 1 atualizada", or "Nenhuma compra nova". */
export function describeSyncResult({ created, updated }: SyncResultResponse): string {
  if (created === 0 && updated === 0) {
    return 'Nenhuma compra nova';
  }
  const parts = [
    created > 0 ? `${created} ${created === 1 ? 'nova' : 'novas'}` : null,
    updated > 0 ? `${updated} ${updated === 1 ? 'atualizada' : 'atualizadas'}` : null,
  ];
  return parts.filter((part) => part !== null).join(' · ');
}

export function syncErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.error === ALREADY_RUNNING_ERROR) {
    return 'Já existe uma busca em andamento.';
  }
  return 'Não foi possível buscar agora. Tente de novo.';
}
