import type { ConnectionResponse } from '@nestly/shared';

/** The consent that expires first, since it is the next one to renew. */
export function earliestConsentExpiry(connections: readonly ConnectionResponse[]): string | null {
  const expiries = connections
    .map((connection) => connection.consentExpiresAt)
    .filter((expiry) => expiry !== null)
    .sort();
  return expiries[0] ?? null;
}
