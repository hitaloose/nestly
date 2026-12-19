import { ClassificationDecision } from '../../transactions/application/save-transaction-classifications.use-case';
import { needsReview } from '../domain/classification-confidence';
import { ClassificationSuggestion } from './ports/transaction-classifier';

const MAX_ALTERNATIVES = 2;

/** Turns a classifier suggestion into a decision, or null when it names no active category. */
export function suggestionToDecision(
  suggestion: ClassificationSuggestion,
  activeCategoryIds: ReadonlySet<string>,
): ClassificationDecision | null {
  const { transactionId, categoryId, confidence } = suggestion;
  if (!activeCategoryIds.has(categoryId)) {
    return null;
  }
  if (!needsReview(confidence)) {
    return { transactionId, kind: 'auto', categoryId };
  }
  const alternatives = usableAlternatives(suggestion, activeCategoryIds);
  return {
    transactionId,
    kind: 'review',
    categoryId,
    suggestedCategoryIds: [categoryId, ...alternatives],
  };
}

function usableAlternatives(
  { categoryId, alternativeCategoryIds }: ClassificationSuggestion,
  activeCategoryIds: ReadonlySet<string>,
): string[] {
  const usable = alternativeCategoryIds.filter(
    (id) => id !== categoryId && activeCategoryIds.has(id),
  );
  return [...new Set(usable)].slice(0, MAX_ALTERNATIVES);
}
