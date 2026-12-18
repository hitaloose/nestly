import { ApiError } from '../../../shared/lib/http-client';
import { describeSyncResult, syncErrorMessage } from './sync-messages';

const SYNCED_AT = '2026-12-17T13:00:00.000Z';

describe('describeSyncResult', () => {
  it.each([
    [0, 0, 'Nenhuma compra nova'],
    [1, 0, '1 nova'],
    [3, 1, '3 novas · 1 atualizada'],
    [0, 2, '2 atualizadas'],
  ])('describes %i created and %i updated as "%s"', (created, updated, expected) => {
    expect(describeSyncResult({ created, updated, syncedAt: SYNCED_AT })).toBe(expected);
  });
});

describe('syncErrorMessage', () => {
  it('explains a sync already running', () => {
    expect(syncErrorMessage(new ApiError(409, 'SyncAlreadyRunningError', 'running'))).toBe(
      'Já existe uma busca em andamento.',
    );
  });

  it('falls back to a generic message', () => {
    expect(syncErrorMessage(new Error('offline'))).toBe(
      'Não foi possível buscar agora. Tente de novo.',
    );
  });
});
