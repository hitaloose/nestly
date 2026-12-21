import { ClassificationStatus } from '@nestly/shared';
import { toMerchantKey } from '../../../shared/domain/merchant-key';
import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { areSameBankDetails, BankDetails } from './bank-details';
import { Installment } from './installment';
import { TransactionFingerprint } from './transaction-fingerprint';

export type PluggyTransactionStatus = 'pending' | 'posted';

/**
 * Whether the purchase counts toward spending. The sync may ignore a card bill payment, but once
 * the user chose either way, only the user changes it again.
 */
export type SpendingChoice =
  'counted' | 'ignored_as_bill_payment' | 'ignored_by_user' | 'counted_by_user';

const IGNORED_CHOICES: readonly SpendingChoice[] = ['ignored_as_bill_payment', 'ignored_by_user'];
const USER_CHOICES: readonly SpendingChoice[] = ['ignored_by_user', 'counted_by_user'];

/** What Pluggy reports about a transaction; it may change between syncs. */
export interface TransactionFacts {
  accountId: string;
  description: string;
  merchantName: string | null;
  amount: Money;
  occurredOn: CalendarDate;
  installment: Installment | null;
  pluggyStatus: PluggyTransactionStatus;
  /** null until a sync reads them; older purchases never get them. */
  details: BankDetails | null;
}

export interface NewTransactionProps {
  id: string;
  pluggyTransactionId: string;
  facts: TransactionFacts;
}

export interface TransactionProps extends NewTransactionProps {
  categoryId: string | null;
  classificationStatus: ClassificationStatus;
  suggestedCategoryIds: readonly string[];
  spending: SpendingChoice;
}

export class Transaction {
  readonly id: string;
  private currentPluggyTransactionId: string;
  private currentFacts: TransactionFacts;
  private currentCategoryId: string | null;
  private currentClassificationStatus: ClassificationStatus;
  private currentSuggestedCategoryIds: readonly string[];
  private currentSpending: SpendingChoice;

  private constructor(props: TransactionProps) {
    this.id = props.id;
    this.currentPluggyTransactionId = props.pluggyTransactionId;
    this.currentFacts = props.facts;
    this.currentCategoryId = props.categoryId;
    this.currentClassificationStatus = props.classificationStatus;
    this.currentSuggestedCategoryIds = [...props.suggestedCategoryIds];
    this.currentSpending = props.spending;
  }

  static create(props: NewTransactionProps): Transaction {
    return new Transaction({
      ...props,
      categoryId: null,
      classificationStatus: 'unclassified',
      suggestedCategoryIds: [],
      spending: 'counted',
    });
  }

  static restore(props: TransactionProps): Transaction {
    return new Transaction(props);
  }

  get pluggyTransactionId(): string {
    return this.currentPluggyTransactionId;
  }

  get facts(): TransactionFacts {
    return this.currentFacts;
  }

  get categoryId(): string | null {
    return this.currentCategoryId;
  }

  get classificationStatus(): ClassificationStatus {
    return this.currentClassificationStatus;
  }

  get suggestedCategoryIds(): readonly string[] {
    return this.currentSuggestedCategoryIds;
  }

  get spending(): SpendingChoice {
    return this.currentSpending;
  }

  /** An ignored purchase stays listed but adds to no total. */
  get ignored(): boolean {
    return IGNORED_CHOICES.includes(this.currentSpending);
  }

  get displayName(): string {
    return this.currentFacts.merchantName ?? this.currentFacts.description;
  }

  get merchantKey(): string {
    return toMerchantKey(this.displayName);
  }

  get fingerprint(): TransactionFingerprint {
    return TransactionFingerprint.of(this.currentFacts);
  }

  hasFacts(facts: TransactionFacts): boolean {
    return areSameFacts(this.currentFacts, facts);
  }

  // Classification belongs to the user and the classifier, so new facts from Pluggy never reset it.
  updateFacts(facts: TransactionFacts): void {
    this.currentFacts = facts;
  }

  // The same purchase, sent back by Pluggy under a new id, keeps everything the app knows about it.
  rekey(pluggyTransactionId: string): void {
    this.currentPluggyTransactionId = pluggyTransactionId;
  }

  classifyAutomatically(categoryId: string): void {
    this.classify(categoryId, 'auto', []);
  }

  // The best guess still counts toward the budget while the user has not reviewed it.
  flagForReview(bestGuessCategoryId: string, suggestedCategoryIds: readonly string[]): void {
    this.classify(bestGuessCategoryId, 'needs_review', suggestedCategoryIds);
  }

  categorizeManually(categoryId: string): void {
    this.classify(categoryId, 'manual', []);
  }

  // A category the user chose is final; only the classifier's own work may be redone.
  isReclassifiable(): boolean {
    return this.currentClassificationStatus !== 'manual';
  }

  ignore(): void {
    this.currentSpending = 'ignored_by_user';
  }

  countAgain(): void {
    this.currentSpending = 'counted_by_user';
  }

  ignoreAsBillPayment(): void {
    if (!USER_CHOICES.includes(this.currentSpending)) {
      this.currentSpending = 'ignored_as_bill_payment';
    }
  }

  private classify(
    categoryId: string,
    status: ClassificationStatus,
    suggestedCategoryIds: readonly string[],
  ): void {
    this.currentCategoryId = categoryId;
    this.currentClassificationStatus = status;
    this.currentSuggestedCategoryIds = [...suggestedCategoryIds];
  }
}

function areSameFacts(current: TransactionFacts, next: TransactionFacts): boolean {
  return (
    current.accountId === next.accountId &&
    current.description === next.description &&
    current.merchantName === next.merchantName &&
    current.amount.equals(next.amount) &&
    current.occurredOn.equals(next.occurredOn) &&
    current.pluggyStatus === next.pluggyStatus &&
    areSameInstallments(current.installment, next.installment) &&
    areSameBankDetails(current.details, next.details)
  );
}

function areSameInstallments(current: Installment | null, next: Installment | null): boolean {
  if (current === null || next === null) {
    return current === next;
  }
  return current.equals(next);
}
