const CPF_PATTERN = /^\d{3}(\d{3})(\d{3})\d{2}$/;
const CNPJ_PATTERN = /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/;
const NOT_A_DIGIT = /\D/g;

/** A whole CNPJ or a masked CPF: the app never stores another person's full document. */
export function toSafeDocument(document: string | undefined): string | null {
  const digits = (document ?? '').replace(NOT_A_DIGIT, '');
  if (CNPJ_PATTERN.test(digits)) {
    return digits.replace(CNPJ_PATTERN, '$1.$2.$3/$4-$5');
  }
  return CPF_PATTERN.test(digits) ? digits.replace(CPF_PATTERN, '***.$1.$2-**') : null;
}
