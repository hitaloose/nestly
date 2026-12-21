import { Injectable } from '@nestjs/common';
import { TransactionWithAccount } from '../../../transactions/application/accounts-of-transactions';
import { ListAccountsByIdsUseCase } from '../../../transactions/application/list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from '../../../transactions/application/list-accounts-by-pluggy-ids.use-case';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import { ListTransactionsByPluggyIdsUseCase } from '../../../transactions/application/list-transactions-by-pluggy-ids.use-case';
import { Account } from '../../../transactions/domain/account';
import { CardAccount, CardAccountReader } from '../../application/ports/card-account.reader';
import { CardPurchase, CardPurchaseReader } from '../../application/ports/card-purchase.reader';

/** Reads the bank purchases through the use cases the transactions feature exports. */
@Injectable()
export class TransactionsCardPurchaseReader implements CardPurchaseReader {
  constructor(
    private readonly listTransactionsByIds: ListTransactionsByIdsUseCase,
    private readonly listTransactionsByPluggyIds: ListTransactionsByPluggyIdsUseCase,
  ) {}

  async findByIds(ids: readonly string[]): Promise<CardPurchase[]> {
    return (await this.listTransactionsByIds.execute(ids)).map(toCardPurchase);
  }

  async findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<CardPurchase[]> {
    const found = await this.listTransactionsByPluggyIds.execute(pluggyTransactionIds);
    return found.map(toCardPurchase);
  }
}

/** Reads the bank accounts through the use cases the transactions feature exports. */
@Injectable()
export class TransactionsCardAccountReader implements CardAccountReader {
  constructor(
    private readonly listAccountsByIds: ListAccountsByIdsUseCase,
    private readonly listAccountsByPluggyIds: ListAccountsByPluggyIdsUseCase,
  ) {}

  async findByIds(ids: readonly string[]): Promise<CardAccount[]> {
    return (await this.listAccountsByIds.execute(ids)).map(toCardAccount);
  }

  async findByPluggyIds(pluggyAccountIds: readonly string[]): Promise<CardAccount[]> {
    return (await this.listAccountsByPluggyIds.execute(pluggyAccountIds)).map(toCardAccount);
  }
}

function toCardPurchase({ transaction, account }: TransactionWithAccount): CardPurchase {
  const { facts } = transaction;
  return {
    id: transaction.id,
    pluggyTransactionId: transaction.pluggyTransactionId,
    accountId: account.id,
    isOnCreditCard: account.kind === 'credit_card',
    displayName: transaction.displayName,
    merchantKey: transaction.merchantKey,
    amount: facts.amount,
    occurredOn: facts.occurredOn,
    installment: facts.installment
      ? {
          number: facts.installment.number,
          total: facts.installment.total,
          purchasedOn: facts.installment.purchasedOn,
        }
      : null,
    ignored: transaction.ignored,
  };
}

function toCardAccount(account: Account): CardAccount {
  return {
    id: account.id,
    pluggyAccountId: account.pluggyAccountId,
    institution: account.institution,
    name: account.name,
  };
}
