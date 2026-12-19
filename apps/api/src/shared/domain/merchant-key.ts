const COMBINING_MARKS = /\p{M}/gu;
const REPEATED_SPACES = /\s+/g;
const EDGE_NON_ALPHANUMERICS = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/** Identifies a merchant across purchases, so a learned rule matches the same store again. */
export function toMerchantKey(displayName: string): string {
  return displayName
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(REPEATED_SPACES, ' ')
    .replace(EDGE_NON_ALPHANUMERICS, '');
}
