import { aTransaction } from '../testing/transaction-builders';
import { countNeedingReview, filterTransactions } from './transaction-filter';

const NUBANK = aTransaction({ institution: 'Nubank' });
const MERCADO_PAGO = aTransaction({ institution: 'Mercado Pago' });
const TO_REVIEW = aTransaction({
  institution: 'Mercado Pago',
  classificationStatus: 'needs_review',
});
const ALL = [NUBANK, MERCADO_PAGO, TO_REVIEW];

describe('filterTransactions', () => {
  it('keeps every transaction for "all"', () => {
    expect(filterTransactions(ALL, { kind: 'all' })).toEqual(ALL);
  });

  it('keeps the transactions of one institution', () => {
    expect(filterTransactions(ALL, { kind: 'institution', institution: 'Mercado Pago' })).toEqual([
      MERCADO_PAGO,
      TO_REVIEW,
    ]);
  });

  it('keeps the transactions that need review', () => {
    expect(filterTransactions(ALL, { kind: 'review' })).toEqual([TO_REVIEW]);
  });
});

describe('countNeedingReview', () => {
  it('counts the transactions that need review', () => {
    expect(countNeedingReview(ALL)).toBe(1);
  });
});
