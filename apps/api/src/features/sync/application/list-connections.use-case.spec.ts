import { Connection } from '../domain/connection';
import { InMemoryConnectionRepository } from '../testing/in-memory-connection.repository';
import { ListConnectionsUseCase } from './list-connections.use-case';

function connectionOf(itemId: string, institution: string): Connection {
  return Connection.create(itemId, {
    institution,
    status: 'active',
    consentExpiresAt: null,
    syncedAt: new Date('2026-12-18T10:00:00Z'),
  });
}

describe('ListConnectionsUseCase', () => {
  it('lists the connections by institution name', async () => {
    const repository = new InMemoryConnectionRepository();
    await repository.save(connectionOf('item-nubank', 'Nubank'));
    await repository.save(connectionOf('item-mercado-pago', 'Mercado Pago'));

    const connections = await new ListConnectionsUseCase(repository).execute();

    expect(connections.map((connection) => connection.institution)).toEqual([
      'Mercado Pago',
      'Nubank',
    ]);
  });
});
