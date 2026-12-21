import { DailyReport, SyncFailureAlert } from '../../domain/daily-report';

export const REPORT_CHANNEL = Symbol('ReportChannel');

/** How many recipients got the message; one failing never stops the others. */
export interface ReportDelivery {
  sentTo: number;
  failedTo: number;
}

export interface ReportChannel {
  /** Zero when the channel is not configured. */
  recipientCount(): number;
  deliverReport(report: DailyReport): Promise<ReportDelivery>;
  deliverSyncFailure(alert: SyncFailureAlert): Promise<ReportDelivery>;
}
