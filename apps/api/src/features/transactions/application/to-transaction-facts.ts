import { Money } from '../../../shared/domain/money';
import { Account } from '../domain/account';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Installment } from '../domain/installment';
import { TransactionFacts } from '../domain/transaction';
import { UnknownPluggyAccountError } from '../domain/transaction-errors';
import { IncomingTransaction } from './import-transactions.command';

function toInstallment({
  number,
  total,
  purchasedOn,
}: NonNullable<IncomingTransaction['installment']>): Installment {
  return Installment.create(number, total, purchasedOn ? CalendarDate.parse(purchasedOn) : null);
}

export function toTransactionFacts(
  incoming: IncomingTransaction,
  accountsByPluggyId: ReadonlyMap<string, Account>,
): TransactionFacts {
  const account = accountsByPluggyId.get(incoming.pluggyAccountId);
  if (!account) {
    throw new UnknownPluggyAccountError(incoming.pluggyAccountId);
  }
  return {
    accountId: account.id,
    description: incoming.description,
    merchantName: incoming.merchantName,
    amount: Money.fromCents(incoming.amountCents),
    occurredOn: CalendarDate.parse(incoming.occurredOn),
    installment: incoming.installment ? toInstallment(incoming.installment) : null,
    pluggyStatus: incoming.pluggyStatus,
    details: incoming.details ?? null,
  };
}
