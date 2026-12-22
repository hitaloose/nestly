import type { DailyReportDeliveryResponse, DailyReportStatusResponse } from '@nestly/shared';
import { ApiError } from '../../../shared/lib/http-client';

const NOT_CONFIGURED_ERROR = 'ReportChannelNotConfiguredError';

/** "Depois da busca diária, quando há compras novas · 2 chats". */
export function describeDailyReportStatus({
  configured,
  chatCount,
}: DailyReportStatusResponse): string {
  if (!configured) {
    return 'Defina TELEGRAM_NESTLY_BOT_TOKEN e TELEGRAM_CHAT_IDS para enviar';
  }
  return `Depois da busca diária, quando há compras novas · ${chatCountOf(chatCount)}`;
}

/** "Enviado para 2 chats", "Enviado para 1 de 2 chats" or, when none got it, the refusal. */
export function describeDailyReportDelivery({
  sentTo,
  failedTo,
}: DailyReportDeliveryResponse): string {
  if (sentTo === 0) {
    return `O Telegram recusou o envio para os ${chatCountOf(failedTo)}`;
  }
  if (failedTo === 0) {
    return `Enviado para ${chatCountOf(sentTo)}`;
  }
  return `Enviado para ${sentTo} de ${chatCountOf(sentTo + failedTo)}`;
}

export function dailyReportErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.error === NOT_CONFIGURED_ERROR) {
    return 'O Telegram não está configurado.';
  }
  return 'Não foi possível enviar agora. Tente de novo.';
}

function chatCountOf(count: number): string {
  return count === 1 ? '1 chat' : `${count} chats`;
}
