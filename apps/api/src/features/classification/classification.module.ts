import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from '../categories/categories.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { BatchTransactionClassifier } from './application/batch-transaction-classifier';
import { CategorizeTransactionUseCase } from './application/categorize-transaction.use-case';
import { ClassifyPendingTransactionsUseCase } from './application/classify-pending-transactions.use-case';
import { CountLearnedMerchantsUseCase } from './application/count-learned-merchants.use-case';
import { MerchantReclassifier } from './application/merchant-reclassifier';
import { MerchantRuleClassifier } from './application/merchant-rule-classifier';
import { MerchantRuleRecorder } from './application/merchant-rule-recorder';
import { MerchantTeacher } from './application/merchant-teacher';
import { PendingClassificationLoader } from './application/pending-classification-loader';
import { MERCHANT_RULE_READER } from './application/ports/merchant-rule.reader';
import { MERCHANT_RULE_WRITER } from './application/ports/merchant-rule.writer';
import { TRANSACTION_CLASSIFIER } from './application/ports/transaction-classifier';
import { agentSdkQuery } from './infrastructure/claude/agent-sdk-query';
import {
  CLAUDE_QUERY,
  ClaudeAgentTransactionClassifier,
} from './infrastructure/claude/claude-agent-transaction-classifier';
import { BackgroundClassificationTrigger } from './infrastructure/sync/background-classification-trigger';
import { MerchantRuleOrmEntity } from './infrastructure/typeorm/merchant-rule.orm-entity';
import { TypeormMerchantRuleRepository } from './infrastructure/typeorm/typeorm-merchant-rule.repository';
import { ClassificationController } from './presentation/classification.controller';
import { TransactionCategoryController } from './presentation/transaction-category.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([MerchantRuleOrmEntity]),
    CategoriesModule,
    TransactionsModule,
  ],
  controllers: [ClassificationController, TransactionCategoryController],
  providers: [
    TypeormMerchantRuleRepository,
    { provide: MERCHANT_RULE_READER, useExisting: TypeormMerchantRuleRepository },
    { provide: MERCHANT_RULE_WRITER, useExisting: TypeormMerchantRuleRepository },
    { provide: CLAUDE_QUERY, useValue: agentSdkQuery },
    { provide: TRANSACTION_CLASSIFIER, useClass: ClaudeAgentTransactionClassifier },
    PendingClassificationLoader,
    MerchantRuleClassifier,
    BatchTransactionClassifier,
    ClassifyPendingTransactionsUseCase,
    MerchantRuleRecorder,
    MerchantReclassifier,
    MerchantTeacher,
    CategorizeTransactionUseCase,
    CountLearnedMerchantsUseCase,
    BackgroundClassificationTrigger,
  ],
  exports: [BackgroundClassificationTrigger],
})
export class ClassificationModule {}
