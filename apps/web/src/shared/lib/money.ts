const CENTS_PER_REAL = 100;

const WHOLE_REAIS = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const WHOLE_NUMBER = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** "R$ 2.687": the compact form for summaries. */
export function formatWholeReais(cents: number): string {
  return WHOLE_REAIS.format(toReais(cents));
}

/** "1.950": whole reais without the currency, next to a label that already says it. */
export function formatWholeNumber(cents: number): string {
  return WHOLE_NUMBER.format(toReais(cents));
}

/** "US$ 9,99": an amount in the currency of a purchase abroad. */
export function formatForeignAmount(amount: { currency: string; amountCents: number }): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: amount.currency }).format(
    amount.amountCents / CENTS_PER_REAL,
  );
}

// Rounded here, half up, so the formatter never decides how to round the cents.
function toReais(cents: number): number {
  return Math.round(cents / CENTS_PER_REAL);
}
