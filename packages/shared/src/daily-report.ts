/** POST /api/daily-report/send: one chat failing never stops the others. */
export interface DailyReportDeliveryResponse {
  sentTo: number;
  failedTo: number;
}

/** GET /api/daily-report/status */
export interface DailyReportStatusResponse {
  /** false when TELEGRAM_NESTLY_BOT_TOKEN or TELEGRAM_CHAT_IDS is missing. */
  configured: boolean;
  chatCount: number;
}
