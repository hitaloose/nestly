import { ConnectionNeedingAttention, SyncFailureAlert } from '../../domain/daily-report';
import { escapeHtml } from './telegram-formats';

// The same words as the badges of Ajustes › Conexões.
const STATUS_LABELS: Record<ConnectionNeedingAttention['status'], string> = {
  needs_action: 'Rever',
  outdated: 'Desatualizada',
};

/** The short message sent instead of the report when the daily sync fails. */
export function formatTelegramSyncFailure({ connections }: SyncFailureAlert): string {
  const warning =
    '⚠️ <b>Não consegui sincronizar hoje.</b>\nO relatório volta depois do próximo sync.';
  if (connections.length === 0) {
    return warning;
  }
  return [warning, '', 'Conexões para ver em Ajustes:', ...connections.map(connectionLine)].join(
    '\n',
  );
}

function connectionLine({ institution, status }: ConnectionNeedingAttention): string {
  return `• ${escapeHtml(institution)} · ${STATUS_LABELS[status]}`;
}
