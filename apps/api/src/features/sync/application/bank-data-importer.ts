import { Injectable } from '@nestjs/common';
import { CardBillingInput } from '../../card-bills/application/record-card-billing.command';
import { RecordCardBillingUseCase } from '../../card-bills/application/record-card-billing.use-case';
import {
  IncomingAccount,
  IncomingTransaction,
} from '../../transactions/application/import-transactions.command';
import { ImportTransactionsUseCase } from '../../transactions/application/import-transactions.use-case';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillPaymentMatcher } from '../domain/bill-payment-matcher';
import { importableAmountCents } from '../domain/importable-amount';
import { BankAccount, BankBill, BankItem, BankTransaction } from './ports/bank-data-source';

/** What the bank sent about one account in a sync. */
export interface FetchedAccount {
  account: BankAccount;
  transactions: readonly BankTransaction[];
  bills: readonly BankBill[];
}

export interface ImportResult {
  created: number;
  updated: number;
}

interface ImportablePurchase {
  transaction: BankTransaction;
  amountCents: number;
}

interface AccountPurchases {
  data: FetchedAccount;
  purchases: ImportablePurchase[];
}

/** Hands the purchases to transactions, then the cards' bills to card-bills. */
@Injectable()
export class BankDataImporter {
  constructor(
    private readonly importTransactions: ImportTransactionsUseCase,
    private readonly recordCardBilling: RecordCardBillingUseCase,
  ) {}

  async import(
    item: BankItem,
    fetched: readonly FetchedAccount[],
    billPayments: BillPaymentMatcher,
  ): Promise<ImportResult> {
    const byAccount = fetched.map((data) => ({
      data,
      purchases: importablePurchasesOf(data, billPayments),
    }));
    const result = await this.importTransactions.execute({
      accounts: fetched.map(({ account }) => toIncomingAccount(account, item)),
      transactions: byAccount.flatMap(({ purchases }) => purchases.map(toIncomingTransaction)),
    });
    await this.recordCardBilling.execute({
      cards: byAccount.filter(isCreditCard).map(toCardBillingInput),
    });
    return result;
  }
}

function isCreditCard({ data }: AccountPurchases): boolean {
  return data.account.kind === 'credit_card';
}

function importablePurchasesOf(
  { account, transactions }: FetchedAccount,
  billPayments: BillPaymentMatcher,
): ImportablePurchase[] {
  return transactions.flatMap((transaction) => {
    const amountCents = importableAmountCents({
      ...transaction,
      accountKind: account.kind,
      accountOwnerDocument: account.ownerDocument,
    });
    if (amountCents === null) {
      return [];
    }
    const purchase = { transaction, amountCents };
    return paidACardBill(account, purchase, billPayments) ? [] : [purchase];
  });
}

function paidACardBill(
  account: BankAccount,
  { transaction, amountCents }: ImportablePurchase,
  billPayments: BillPaymentMatcher,
): boolean {
  return (
    account.kind === 'checking' &&
    billPayments.claim({ amountCents, occurredOn: CalendarDate.parse(transaction.occurredOn) })
  );
}

function toIncomingAccount(account: BankAccount, item: BankItem): IncomingAccount {
  return {
    pluggyAccountId: account.pluggyAccountId,
    institution: item.institution,
    kind: account.kind,
    name: account.name,
  };
}

function toIncomingTransaction({
  transaction,
  amountCents,
}: ImportablePurchase): IncomingTransaction {
  return {
    pluggyTransactionId: transaction.pluggyTransactionId,
    pluggyAccountId: transaction.pluggyAccountId,
    description: transaction.description,
    merchantName: transaction.merchantName,
    amountCents,
    occurredOn: transaction.occurredOn,
    installment: transaction.installment,
    pluggyStatus: transaction.pluggyStatus,
  };
}

function toCardBillingInput({ data, purchases }: AccountPurchases): CardBillingInput {
  return {
    pluggyAccountId: data.account.pluggyAccountId,
    billingCycle: data.account.billingCycle,
    bills: data.bills.map(({ pluggyAccountId: _account, payments: _payments, ...bill }) => bill),
    purchases: purchases.map(({ transaction }) => ({
      pluggyTransactionId: transaction.pluggyTransactionId,
      billId: transaction.billId,
      billForecastMonth: transaction.billForecastMonth,
    })),
  };
}
