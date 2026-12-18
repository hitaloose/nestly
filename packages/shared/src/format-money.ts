const CENTS_PER_REAL = 100;

const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatMoney(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new RangeError(`Money must be integer cents, received ${cents}`);
  }
  return brlFormatter.format(cents / CENTS_PER_REAL);
}
