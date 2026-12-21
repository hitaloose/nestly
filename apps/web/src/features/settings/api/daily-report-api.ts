import type { DailyReportDeliveryResponse, DailyReportStatusResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const DAILY_REPORT_PATH = '/daily-report';

export function fetchDailyReportStatus(): Promise<DailyReportStatusResponse> {
  return httpClient.get<DailyReportStatusResponse>(`${DAILY_REPORT_PATH}/status`);
}

export function sendDailyReport(): Promise<DailyReportDeliveryResponse> {
  return httpClient.post<DailyReportDeliveryResponse>(`${DAILY_REPORT_PATH}/send`);
}
