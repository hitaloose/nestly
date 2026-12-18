import { Connection } from '../domain/connection';
import { ConnectionReader } from '../application/ports/connection.reader';
import { ConnectionWriter } from '../application/ports/connection.writer';

export type ConnectionRepository = ConnectionReader & ConnectionWriter;

function buildConnection(itemId: string, institution: string): Connection {
  return Connection.create(itemId, {
    institution,
    status: 'active',
    consentExpiresAt: new Date('2027-03-12T00:00:00.000Z'),
    syncedAt: new Date('2026-12-18T10:00:00.000Z'),
  });
}

export function describeConnectionRepositoryContract(
  createRepository: () => Promise<ConnectionRepository>,
): void {
  let repository: ConnectionRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('has no connections when empty', async () => {
    expect(await repository.findAll()).toEqual([]);
    expect(await repository.findByItemId('item-nubank')).toBeNull();
  });

  it('finds a saved connection with its whole state', async () => {
    await repository.save(buildConnection('item-nubank', 'Nubank'));

    const found = await repository.findByItemId('item-nubank');

    expect(found?.institution).toBe('Nubank');
    expect(found?.status).toBe('active');
    expect(found?.consentExpiresAt?.toISOString()).toBe('2027-03-12T00:00:00.000Z');
    expect(found?.lastSyncedAt.toISOString()).toBe('2026-12-18T10:00:00.000Z');
  });

  it('lists every saved connection', async () => {
    await repository.save(buildConnection('item-nubank', 'Nubank'));
    await repository.save(buildConnection('item-mercado-pago', 'Mercado Pago'));

    const all = await repository.findAll();

    expect(all.map((connection) => connection.itemId).sort()).toEqual([
      'item-mercado-pago',
      'item-nubank',
    ]);
  });

  it('updates a connection saved again', async () => {
    const connection = buildConnection('item-nubank', 'Nubank');
    await repository.save(connection);

    connection.recordSync({
      institution: 'Nubank',
      status: 'outdated',
      consentExpiresAt: null,
      syncedAt: new Date('2026-12-19T10:00:00.000Z'),
    });
    await repository.save(connection);

    const found = await repository.findByItemId('item-nubank');
    expect(found?.status).toBe('outdated');
    expect(found?.consentExpiresAt).toBeNull();
    expect(await repository.findAll()).toHaveLength(1);
  });
}
