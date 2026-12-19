export const CONFIDENCE_THRESHOLD = 0.8;

export function needsReview(confidence: number): boolean {
  return confidence < CONFIDENCE_THRESHOLD;
}
