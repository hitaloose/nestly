import type { ClassificationRunResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function runClassification(): Promise<ClassificationRunResponse> {
  return httpClient.post<ClassificationRunResponse>('/classification/run');
}
