import { formatTelegramSyncFailure } from './telegram-sync-failure-formatter';

describe('formatTelegramSyncFailure', () => {
  it('warns that the daily sync failed', () => {
    expect(formatTelegramSyncFailure({ connections: [] })).toBe(
      '⚠️ <b>Não consegui sincronizar hoje.</b>\nO relatório volta depois do próximo sync.',
    );
  });

  it('lists the connections to look at, as Ajustes names their status', () => {
    const message = formatTelegramSyncFailure({
      connections: [
        { institution: 'Mercado Pago', status: 'needs_action' },
        { institution: 'Nu & Cia', status: 'outdated' },
      ],
    });

    expect(message).toContain(
      'Conexões para ver em Ajustes:\n• Mercado Pago · Rever\n• Nu &amp; Cia · Desatualizada',
    );
  });
});
