import { UnclassifiedTransaction } from '../../transactions/application/list-unclassified-transactions.use-case';
import { ClassifiableTransaction } from './ports/transaction-classifier';

export function toClassifiableTransaction({
  transaction,
  account,
}: UnclassifiedTransaction): ClassifiableTransaction {
  return {
    id: transaction.id,
    displayName: transaction.displayName,
    description: transaction.facts.description,
    amountCents: transaction.facts.amount.cents,
    institution: account.institution,
    accountKind: account.kind,
  };
}
