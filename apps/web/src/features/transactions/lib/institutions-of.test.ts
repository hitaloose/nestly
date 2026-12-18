import { aTransaction } from '../testing/transaction-builders';
import { institutionsOf } from './institutions-of';

describe('institutionsOf', () => {
  it('lists each institution once, in alphabetical order', () => {
    const institutions = institutionsOf([
      aTransaction({ institution: 'Nubank' }),
      aTransaction({ institution: 'Mercado Pago' }),
      aTransaction({ institution: 'Nubank' }),
    ]);

    expect(institutions).toEqual(['Mercado Pago', 'Nubank']);
  });
});
