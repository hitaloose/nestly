import { ListAccountsByIdsUseCase } from '../../transactions/application/list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from '../../transactions/application/list-accounts-by-pluggy-ids.use-case';
import { ListTransactionsByIdsUseCase } from '../../transactions/application/list-transactions-by-ids.use-case';
import { ListTransactionsByPluggyIdsUseCase } from '../../transactions/application/list-transactions-by-pluggy-ids.use-case';
import { IncomingTransaction } from '../../transactions/application/import-transactions.command';
import { Transaction } from '../../transactions/domain/transaction';
import { InMemoryAccountRepository } from '../../transactions/testing/in-memory-account.repository';
import { importPurchases } from '../../transactions/testing/import-purchases';
import { InMemoryTransactionRepository } from '../../transactions/testing/in-memory-transaction.repository';
import { CardBillPlacer } from '../application/card-bill-placer';
import { CardBillingRecorder } from '../application/card-billing-recorder';
import { CardCycleKeeper } from '../application/card-cycle-keeper';
import { InstallmentRecorder } from '../application/installment-recorder';
import { RecordCardBillingUseCase } from '../application/record-card-billing.use-case';
import {
  TransactionsCardAccountReader,
  TransactionsCardPurchaseReader,
} from '../infrastructure/transactions/transactions-card-readers';
import {
  InMemoryBillAssignmentRepository,
  InMemoryBillingCycleRepository,
  InMemoryCardBillRepository,
  InMemoryInstallmentPlanRepository,
} from './in-memory-card-bills.repositories';

/** In-memory repositories of card bills and of the bank purchases they read. */
export class CardBillsTestWorld {
  readonly accounts = new InMemoryAccountRepository();
  readonly transactions = new InMemoryTransactionRepository();
  readonly cycles = new InMemoryBillingCycleRepository();
  readonly bills = new InMemoryCardBillRepository();
  readonly assignments = new InMemoryBillAssignmentRepository();
  readonly plans = new InMemoryInstallmentPlanRepository();
  readonly purchaseReader = new TransactionsCardPurchaseReader(
    new ListTransactionsByIdsUseCase(this.transactions, this.accounts),
    new ListTransactionsByPluggyIdsUseCase(this.transactions, this.accounts),
  );
  readonly accountReader = new TransactionsCardAccountReader(
    new ListAccountsByIdsUseCase(this.accounts),
    new ListAccountsByPluggyIdsUseCase(this.accounts),
  );

  recordCardBillingUseCase(): RecordCardBillingUseCase {
    return new RecordCardBillingUseCase(
      this.accountReader,
      new CardCycleKeeper(this.cycles, this.cycles),
      new CardBillingRecorder(
        this.purchaseReader,
        new CardBillPlacer(this.bills, this.bills, this.assignments),
        new InstallmentRecorder(this.plans, this.plans),
      ),
    );
  }

  importPurchases(purchases: readonly IncomingTransaction[]): Promise<Map<string, Transaction>> {
    return importPurchases(this, purchases);
  }
}
