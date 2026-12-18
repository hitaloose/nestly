import { ClassificationStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CalendarDate } from './calendar-date';
import { Installment } from './installment';

export type PluggyTransactionStatus = 'pending' | 'posted';

/** What Pluggy reports about a transaction; it may change between syncs. */
export interface TransactionFacts {
  accountId: string;
  description: string;
  merchantName: string | null;
  amount: Money;
  occurredOn: CalendarDate;
  installment: Installment | null;
  pluggyStatus: PluggyTransactionStatus;
}

export interface NewTransactionProps {
  id: string;
  pluggyTransactionId: string;
  facts: TransactionFacts;
}

export interface TransactionProps extends NewTransactionProps {
  categoryId: string | null;
  classificationStatus: ClassificationStatus;
}

export class Transaction {
  readonly id: string;
  readonly pluggyTransactionId: string;
  private currentFacts: TransactionFacts;
  private currentCategoryId: string | null;
  private currentClassificationStatus: ClassificationStatus;

  private constructor(props: TransactionProps) {
    this.id = props.id;
    this.pluggyTransactionId = props.pluggyTransactionId;
    this.currentFacts = props.facts;
    this.currentCategoryId = props.categoryId;
    this.currentClassificationStatus = props.classificationStatus;
  }

  static create(props: NewTransactionProps): Transaction {
    return new Transaction({ ...props, categoryId: null, classificationStatus: 'unclassified' });
  }

  static restore(props: TransactionProps): Transaction {
    return new Transaction(props);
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

  get displayName(): string {
    return this.currentFacts.merchantName ?? this.currentFacts.description;
  }

  hasFacts(facts: TransactionFacts): boolean {
    return areSameFacts(this.currentFacts, facts);
  }

  // Classification belongs to the user and the classifier, so new facts from Pluggy never reset it.
  updateFacts(facts: TransactionFacts): void {
    this.currentFacts = facts;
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
    areSameInstallments(current.installment, next.installment)
  );
}

function areSameInstallments(current: Installment | null, next: Installment | null): boolean {
  if (current === null || next === null) {
    return current === next;
  }
  return current.equals(next);
}
