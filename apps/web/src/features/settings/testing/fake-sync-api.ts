import type { ConnectionResponse, SyncResultResponse, SyncScheduleResponse } from '@nestly/shared';
import type { StubHandler, StubResponse } from '../../../test/stub-fetch';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

interface FakeSyncState {
  connections: ConnectionResponse[];
  schedule: SyncScheduleResponse;
  syncResult: SyncResultResponse;
  connectionsAfterSync?: ConnectionResponse[];
}

// Mirrors /api/sync: the manual sync, the connections and the daily schedule.
export class FakeSyncApi {
  syncRequests = 0;
  failSyncWith: StubResponse | null = null;

  constructor(private readonly state: FakeSyncState) {}

  get schedule(): SyncScheduleResponse {
    return this.state.schedule;
  }

  readonly handle: StubHandler = (request) => {
    const route = `${request.method} ${request.path}`;
    if (route === 'POST /api/sync') {
      return this.sync();
    }
    if (route === 'GET /api/sync/connections') {
      return { status: 200, body: this.state.connections };
    }
    if (route === 'GET /api/sync/schedule') {
      return { status: 200, body: this.state.schedule };
    }
    if (route === 'PUT /api/sync/schedule') {
      return this.updateSchedule((request.body as { time: string }).time);
    }
    return { status: 404, body: { error: 'NotFound', message: route } };
  };

  private sync(): StubResponse {
    this.syncRequests += 1;
    if (this.failSyncWith) {
      return this.failSyncWith;
    }
    this.state.connections = this.state.connectionsAfterSync ?? this.state.connections;
    return { status: 200, body: this.state.syncResult };
  }

  private updateSchedule(time: string): StubResponse {
    if (!TIME_PATTERN.test(time)) {
      return { status: 422, body: { error: 'InvalidDailyScheduleTimeError', message: time } };
    }
    this.state.schedule = { time, nextRunAt: this.state.schedule.nextRunAt };
    return { status: 200, body: this.state.schedule };
  }
}
