import { Connection, ConnectionSnapshot } from './connection';

const FIRST_SYNC: ConnectionSnapshot = {
  institution: 'Nubank',
  status: 'active',
  consentExpiresAt: new Date('2027-03-12T00:00:00Z'),
  syncedAt: new Date('2026-12-17T10:00:00Z'),
};

describe('Connection', () => {
  it('is created from what the first sync saw', () => {
    const connection = Connection.create('item-nubank', FIRST_SYNC);

    expect(connection.itemId).toBe('item-nubank');
    expect(connection.institution).toBe('Nubank');
    expect(connection.status).toBe('active');
    expect(connection.consentExpiresAt).toEqual(FIRST_SYNC.consentExpiresAt);
    expect(connection.lastSyncedAt).toEqual(FIRST_SYNC.syncedAt);
  });

  it('records what a later sync saw', () => {
    const connection = Connection.create('item-nubank', FIRST_SYNC);
    const laterSync = new Date('2026-12-18T10:00:00Z');

    connection.recordSync({
      institution: 'Nubank',
      status: 'needs_action',
      consentExpiresAt: null,
      syncedAt: laterSync,
    });

    expect(connection.status).toBe('needs_action');
    expect(connection.consentExpiresAt).toBeNull();
    expect(connection.lastSyncedAt).toEqual(laterSync);
  });
});
