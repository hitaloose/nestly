import {
  CategoryOption,
  ClassifiableTransaction,
  ClassificationSuggestion,
  TransactionClassifier,
} from '../application/ports/transaction-classifier';

type Answer = (
  transaction: ClassifiableTransaction,
  categories: readonly CategoryOption[],
) => Omit<ClassificationSuggestion, 'transactionId'> | null;

/** Answers each transaction with a programmed suggestion, or none when the answer is null. */
export class FakeTransactionClassifier implements TransactionClassifier {
  readonly calls: ClassifiableTransaction[][] = [];
  readonly offeredCategories: CategoryOption[][] = [];
  private answer: Answer = () => null;
  private failingCalls = new Set<number>();

  answerWith(answer: Answer): void {
    this.answer = answer;
  }

  /** Makes the call with this zero-based position fail, as a broken Claude response would. */
  failCall(position: number): void {
    this.failingCalls.add(position);
  }

  async classify(
    transactions: readonly ClassifiableTransaction[],
    categories: readonly CategoryOption[],
  ): Promise<ClassificationSuggestion[]> {
    const position = this.calls.length;
    this.calls.push([...transactions]);
    this.offeredCategories.push([...categories]);
    if (this.failingCalls.has(position)) {
      throw new Error('The classifier failed');
    }
    return transactions.flatMap((transaction) => {
      const suggestion = this.answer(transaction, categories);
      return suggestion ? [{ transactionId: transaction.id, ...suggestion }] : [];
    });
  }
}
