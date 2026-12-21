import type { DailyReportDeliveryResponse, DailyReportStatusResponse } from '@nestly/shared';
import type { StubHandler, StubResponse } from '../../../test/stub-fetch';

const STATUS_ROUTE = 'GET /api/daily-report/status';
const SEND_ROUTE = 'POST /api/daily-report/send';

// Mirrors /api/daily-report, the Telegram card of Ajustes.
export class FakeDailyReportApi {
  sendRequests = 0;
  delivery: DailyReportDeliveryResponse = { sentTo: 2, failedTo: 0 };
  failSendWith: StubResponse | null = null;

  constructor(private readonly status: DailyReportStatusResponse) {}

  handles(path: string): boolean {
    return path.startsWith('/api/daily-report');
  }

  readonly handle: StubHandler = (request) => {
    const route = `${request.method} ${request.path}`;
    if (route === STATUS_ROUTE) {
      return { status: 200, body: this.status };
    }
    if (route === SEND_ROUTE) {
      this.sendRequests += 1;
      return this.failSendWith ?? { status: 200, body: this.delivery };
    }
    return { status: 404, body: { error: 'NotFound', message: route } };
  };
}
