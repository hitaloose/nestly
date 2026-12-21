const CENTS_PER_UNIT = 100;

/** Pluggy sends amounts as decimal numbers; the app only handles cents. */
export function toCents(amount: number): number {
  return Math.round(amount * CENTS_PER_UNIT);
}
