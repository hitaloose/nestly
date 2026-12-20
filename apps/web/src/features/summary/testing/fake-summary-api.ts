import type { TodaySummaryResponse } from '@nestly/shared';
import type { StubHandler } from '../../../test/stub-fetch';

const TODAY_PATH = '/api/summary/today';

// Mirrors GET /api/summary/today.
export class FakeSummaryApi {
  constructor(private summary: TodaySummaryResponse) {}

  replaceSummary(summary: TodaySummaryResponse): void {
    this.summary = summary;
  }

  readonly handle: StubHandler = (request) => {
    if (request.method === 'GET' && request.path === TODAY_PATH) {
      return { status: 200, body: this.summary };
    }
    return { status: 404, body: { error: 'NotFound', message: request.path } };
  };
}
