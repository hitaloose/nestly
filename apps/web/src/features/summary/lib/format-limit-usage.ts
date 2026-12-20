const CENTS_PER_REAL = 100;

const WHOLE_REAIS = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const WHOLE_NUMBER = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** "R$ 1.104 / 1.200": the compact form the Hoje screen fits next to a category name. */
export function formatLimitUsage(spentCents: number, limitCents: number): string {
  return `${WHOLE_REAIS.format(toReais(spentCents))} / ${WHOLE_NUMBER.format(toReais(limitCents))}`;
}

// Rounded here, half up, so the formatter never decides how to round the cents.
function toReais(cents: number): number {
  return Math.round(cents / CENTS_PER_REAL);
}
