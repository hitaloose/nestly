export interface ClassificationRunResult {
  classified: number;
  needsReview: number;
  failed: number;
}

export const NOTHING_CLASSIFIED: ClassificationRunResult = {
  classified: 0,
  needsReview: 0,
  failed: 0,
};

export function sumResults(
  first: ClassificationRunResult,
  second: ClassificationRunResult,
): ClassificationRunResult {
  return {
    classified: first.classified + second.classified,
    needsReview: first.needsReview + second.needsReview,
    failed: first.failed + second.failed,
  };
}
