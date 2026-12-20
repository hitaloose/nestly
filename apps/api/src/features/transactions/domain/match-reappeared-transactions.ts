import { Transaction, TransactionFacts } from './transaction';
import { TransactionFingerprint } from './transaction-fingerprint';

/** A transaction as Pluggy reports it in one sync. */
export interface ReportedTransaction {
  pluggyTransactionId: string;
  facts: TransactionFacts;
}

/**
 * Pairs each newcomer with a stored transaction of the same fingerprint that Pluggy left out
 * of this sync, answering the stored ones by the newcomer's Pluggy id. A stored transaction
 * still reported under its own id is a real twin purchase, so it is never taken.
 */
export function matchReappearedTransactions(
  newcomers: readonly ReportedTransaction[],
  candidates: readonly Transaction[],
  reportedPluggyIds: ReadonlySet<string>,
): Map<string, Transaction> {
  const available = candidates.filter(
    (candidate) => !reportedPluggyIds.has(candidate.pluggyTransactionId),
  );
  const matches = new Map<string, Transaction>();
  for (const newcomer of newcomers) {
    const match = takeSameFingerprint(available, TransactionFingerprint.of(newcomer.facts));
    if (match) {
      matches.set(newcomer.pluggyTransactionId, match);
    }
  }
  return matches;
}

function takeSameFingerprint(
  available: Transaction[],
  fingerprint: TransactionFingerprint,
): Transaction | undefined {
  const index = available.findIndex((candidate) => candidate.fingerprint.equals(fingerprint));
  return index === -1 ? undefined : available.splice(index, 1)[0];
}
