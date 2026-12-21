import { ReportChannel, ReportDelivery } from '../application/ports/report-channel';
import { DailyReport, SyncFailureAlert } from '../domain/daily-report';

export class RecordingReportChannel implements ReportChannel {
  readonly reports: DailyReport[] = [];
  readonly alerts: SyncFailureAlert[] = [];
  private recipients = 2;

  setRecipientCount(count: number): void {
    this.recipients = count;
  }

  recipientCount(): number {
    return this.recipients;
  }

  async deliverReport(report: DailyReport): Promise<ReportDelivery> {
    this.reports.push(report);
    return { sentTo: this.recipients, failedTo: 0 };
  }

  async deliverSyncFailure(alert: SyncFailureAlert): Promise<ReportDelivery> {
    this.alerts.push(alert);
    return { sentTo: this.recipients, failedTo: 0 };
  }
}
