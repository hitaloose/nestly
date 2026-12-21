const COMBINING_MARKS = /\p{M}/gu;
const REPEATED_SPACES = /\s+/g;
const EDGE_NON_ALPHANUMERICS = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
// Nubank appends "2/6" to every installment's description.
const TRAILING_INSTALLMENT_COUNTER = /\s+\d{1,2}\/\d{1,2}\s*$/u;

/** Identifies a merchant across purchases, so a learned rule matches the same store again. */
export function toMerchantKey(displayName: string): string {
  return displayName
    .replace(TRAILING_INSTALLMENT_COUNTER, '')
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(REPEATED_SPACES, ' ')
    .replace(EDGE_NON_ALPHANUMERICS, '');
}

/** Mercado Pago cuts the same merchant's name at a different length in each purchase. */
export function isSameMerchant(firstKey: string, secondKey: string): boolean {
  if (firstKey === '' || secondKey === '') {
    return false;
  }
  return firstKey.startsWith(secondKey) || secondKey.startsWith(firstKey);
}
