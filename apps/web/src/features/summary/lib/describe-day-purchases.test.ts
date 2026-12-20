import { aTransaction } from '../../transactions/testing/transaction-builders';
import { describeDayPurchases } from './describe-day-purchases';

describe('describeDayPurchases', () => {
  it('counts the purchases and names the banks', () => {
    const purchases = [
      aTransaction({ institution: 'Nubank' }),
      aTransaction({ institution: 'Mercado Pago' }),
      aTransaction({ institution: 'Nubank' }),
    ];

    expect(describeDayPurchases(purchases)).toBe('3 compras · Mercado Pago e Nubank');
  });

  it('speaks of a single purchase in the singular', () => {
    expect(describeDayPurchases([aTransaction({ institution: 'Nubank' })])).toBe(
      '1 compra · Nubank',
    );
  });

  it('says when there was no purchase', () => {
    expect(describeDayPurchases([])).toBe('Nenhuma compra');
  });
});
