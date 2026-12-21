import { ListConnectionsUseCase } from '../../../sync/application/list-connections.use-case';
import { Connection } from '../../../sync/domain/connection';
import { InMemoryConnectionRepository } from '../../../sync/testing/in-memory-connection.repository';
import { SyncHistoryConnectionsReader } from './sync-history-connections.reader';

const SYNCED_AT = new Date('2026-12-20T10:00:00.000Z');

describe('SyncHistoryConnectionsReader', () => {
  it('gives the connections that are not active, by bank name', async () => {
    const connections = new InMemoryConnectionRepository();
    for (const [itemId, institution, status] of [
      ['item-nubank', 'Nubank', 'outdated'],
      ['item-mp', 'Mercado Pago', 'needs_action'],
      ['item-inter', 'Inter', 'active'],
    ] as const) {
      await connections.save(
        Connection.create(itemId, {
          institution,
          status,
          consentExpiresAt: null,
          syncedAt: SYNCED_AT,
        }),
      );
    }
    const reader = new SyncHistoryConnectionsReader(new ListConnectionsUseCase(connections));

    expect(await reader.read()).toEqual([
      { institution: 'Mercado Pago', status: 'needs_action' },
      { institution: 'Nubank', status: 'outdated' },
    ]);
  });
});
