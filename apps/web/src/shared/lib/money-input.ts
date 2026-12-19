const CENTS_PER_REAL = 100;
const CENT_DIGITS = 2;
const CURRENCY_AND_SPACES = /R\$|\s/g;
// "1.950,00", "1950", "19,9": thousand dots must group 3 digits; at most 2 decimal digits.
const GROUPED_AMOUNT = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;
const PLAIN_AMOUNT = /^\d+(,\d{1,2})?$/;

const inputFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: CENT_DIGITS,
  maximumFractionDigits: CENT_DIGITS,
});

/** Cents typed in pt-BR ("R$ 1.950,00"), or null when the text is not an amount. */
export function parseMoneyInput(text: string): number | null {
  const compact = text.replace(CURRENCY_AND_SPACES, '');
  if (!GROUPED_AMOUNT.test(compact) && !PLAIN_AMOUNT.test(compact)) {
    return null;
  }
  const [reais = '0', cents = ''] = compact.replaceAll('.', '').split(',');
  return Number(reais) * CENTS_PER_REAL + Number(cents.padEnd(CENT_DIGITS, '0'));
}

/** "1.950,00": cents written the way the user types them, without the currency. */
export function formatMoneyInput(cents: number): string {
  return inputFormatter.format(cents / CENTS_PER_REAL);
}
