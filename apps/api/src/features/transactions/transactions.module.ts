import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from '../categories/categories.module';
import { AccountUpserter } from './application/account-upserter';
import { CountTransactionAgainUseCase } from './application/count-transaction-again.use-case';
import { GetTransactionUseCase } from './application/get-transaction.use-case';
import { IgnoreBillPaymentsUseCase } from './application/ignore-bill-payments.use-case';
import { IgnoreTransactionUseCase } from './application/ignore-transaction.use-case';
import { ImportTransactionsUseCase } from './application/import-transactions.use-case';
import { ListPeriodTransactionsUseCase } from './application/list-period-transactions.use-case';
import { ListReclassifiableByMerchantUseCase } from './application/list-reclassifiable-by-merchant.use-case';
import { ListUnclassifiedTransactionsUseCase } from './application/list-unclassified-transactions.use-case';
import { SaveTransactionClassificationsUseCase } from './application/save-transaction-classifications.use-case';
import { ListMonthTransactionsUseCase } from './application/list-month-transactions.use-case';
import { ListTransactionsByIdsUseCase } from './application/list-transactions-by-ids.use-case';
import { ListTransactionsByPluggyIdsUseCase } from './application/list-transactions-by-pluggy-ids.use-case';
import { ListAccountsByIdsUseCase } from './application/list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from './application/list-accounts-by-pluggy-ids.use-case';
import { ListCardAccountsUseCase } from './application/list-card-accounts.use-case';
import { ACCOUNT_READER } from './application/ports/account.reader';
import { ACCOUNT_WRITER } from './application/ports/account.writer';
import { TRANSACTION_READER } from './application/ports/transaction.reader';
import { TRANSACTION_WRITER } from './application/ports/transaction.writer';
import { AccountOrmEntity } from './infrastructure/typeorm/account.orm-entity';
import { TransactionOrmEntity } from './infrastructure/typeorm/transaction.orm-entity';
import { TypeormAccountRepository } from './infrastructure/typeorm/typeorm-account.repository';
import { TypeormTransactionRepository } from './infrastructure/typeorm/typeorm-transaction.repository';
import { CardsController } from './presentation/cards.controller';
import { TransactionsController } from './presentation/transactions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AccountOrmEntity, TransactionOrmEntity]), CategoriesModule],
  controllers: [TransactionsController, CardsController],
  providers: [
    TypeormAccountRepository,
    TypeormTransactionRepository,
    { provide: ACCOUNT_READER, useExisting: TypeormAccountRepository },
    { provide: ACCOUNT_WRITER, useExisting: TypeormAccountRepository },
    { provide: TRANSACTION_READER, useExisting: TypeormTransactionRepository },
    { provide: TRANSACTION_WRITER, useExisting: TypeormTransactionRepository },
    AccountUpserter,
    ImportTransactionsUseCase,
    ListMonthTransactionsUseCase,
    ListPeriodTransactionsUseCase,
    ListTransactionsByIdsUseCase,
    ListTransactionsByPluggyIdsUseCase,
    ListAccountsByIdsUseCase,
    ListAccountsByPluggyIdsUseCase,
    ListCardAccountsUseCase,
    ListUnclassifiedTransactionsUseCase,
    ListReclassifiableByMerchantUseCase,
    GetTransactionUseCase,
    SaveTransactionClassificationsUseCase,
    IgnoreTransactionUseCase,
    CountTransactionAgainUseCase,
    IgnoreBillPaymentsUseCase,
  ],
  exports: [
    ImportTransactionsUseCase,
    ListMonthTransactionsUseCase,
    ListPeriodTransactionsUseCase,
    ListTransactionsByIdsUseCase,
    ListTransactionsByPluggyIdsUseCase,
    ListAccountsByIdsUseCase,
    ListAccountsByPluggyIdsUseCase,
    ListCardAccountsUseCase,
    ListUnclassifiedTransactionsUseCase,
    ListReclassifiableByMerchantUseCase,
    GetTransactionUseCase,
    SaveTransactionClassificationsUseCase,
    IgnoreBillPaymentsUseCase,
  ],
})
export class TransactionsModule {}
