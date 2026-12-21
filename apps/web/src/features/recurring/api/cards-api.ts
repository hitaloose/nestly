import type { CardResponse, PaymentCandidateResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchCards(): Promise<CardResponse[]> {
  return httpClient.get<CardResponse[]>('/cards');
}

/** The latest purchase of each merchant of a card, newest first. */
export function fetchCardCharges(cardAccountId: string): Promise<PaymentCandidateResponse[]> {
  return httpClient.get<PaymentCandidateResponse[]>(
    `/recurring/card-charges?cardAccountId=${cardAccountId}`,
  );
}
