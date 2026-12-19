import type { ClassificationRunResponse } from '@nestly/shared';
import type { StubHandler, StubResponse } from '../../../test/stub-fetch';

const RUN_ROUTE = 'POST /api/classification/run';

// Mirrors POST /api/classification/run, the "Classificar agora" button.
export class FakeClassificationApi {
  runRequests = 0;
  failRunWith: StubResponse | null = null;

  constructor(private readonly runResult: ClassificationRunResponse) {}

  handles(path: string): boolean {
    return path.startsWith('/api/classification');
  }

  readonly handle: StubHandler = (request) => {
    const route = `${request.method} ${request.path}`;
    if (route !== RUN_ROUTE) {
      return { status: 404, body: { error: 'NotFound', message: route } };
    }
    this.runRequests += 1;
    return this.failRunWith ?? { status: 200, body: this.runResult };
  };
}
