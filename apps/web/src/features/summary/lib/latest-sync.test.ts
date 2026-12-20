import type { ConnectionResponse } from '@nestly/shared';
import { latestSyncOf } from './latest-sync';

function aConnection(lastSyncedAt: string): ConnectionResponse {
  return {
    itemId: lastSyncedAt,
    institution: 'Nubank',
    status: 'active',
    lastSyncedAt,
    consentExpiresAt: null,
  };
}

describe('latestSyncOf', () => {
  it('picks the most recent sync among the connections', () => {
    const connections = [
      aConnection('2026-12-16T09:00:00.000Z'),
      aConnection('2026-12-17T09:02:00.000Z'),
      aConnection('2026-12-15T09:00:00.000Z'),
    ];

    expect(latestSyncOf(connections)).toBe('2026-12-17T09:02:00.000Z');
  });

  it('has none before the first sync', () => {
    expect(latestSyncOf([])).toBeNull();
  });
});
