import type { ConnectionResponse, SyncResultResponse, SyncScheduleResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const SYNC_PATH = '/sync';

export function runSync(): Promise<SyncResultResponse> {
  return httpClient.post<SyncResultResponse>(SYNC_PATH);
}

export function fetchConnections(): Promise<ConnectionResponse[]> {
  return httpClient.get<ConnectionResponse[]>(`${SYNC_PATH}/connections`);
}

export function fetchSyncSchedule(): Promise<SyncScheduleResponse> {
  return httpClient.get<SyncScheduleResponse>(`${SYNC_PATH}/schedule`);
}

export function updateSyncSchedule(time: string): Promise<SyncScheduleResponse> {
  return httpClient.put<SyncScheduleResponse>(`${SYNC_PATH}/schedule`, { time });
}
