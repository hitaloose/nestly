import { toMerchantKey } from './merchant-key';

describe('toMerchantKey', () => {
  it('ignores letter case', () => {
    expect(toMerchantKey('PAG*JoaoSilva')).toBe(toMerchantKey('pag*joaosilva'));
  });

  it('ignores accents', () => {
    expect(toMerchantKey('Padaria São João')).toBe(toMerchantKey('PADARIA SAO JOAO'));
  });

  it('collapses repeated spaces', () => {
    expect(toMerchantKey('Posto   Shell')).toBe(toMerchantKey('Posto Shell'));
  });

  it('trims spaces and punctuation at the ends', () => {
    expect(toMerchantKey('  *Uber Trip. ')).toBe(toMerchantKey('Uber Trip'));
  });

  it('keeps punctuation in the middle', () => {
    expect(toMerchantKey('Pag*JoaoSilva')).toBe('pag*joaosilva');
  });

  it('keeps digits, so different numbers are different merchants', () => {
    expect(toMerchantKey('UBER *TRIP 1234')).not.toBe(toMerchantKey('UBER *TRIP 9876'));
  });

  it('ignores the installment counter the bank appends to the name', () => {
    expect(toMerchantKey('Airbnb * Hmrpx9m3e2 2/6')).toBe(toMerchantKey('Airbnb * Hmrpx9m3e2'));
    expect(toMerchantKey('Shein *Shein.Com 12/12')).toBe('shein *shein.com');
  });

  it('keeps a number that is not an installment counter', () => {
    expect(toMerchantKey('Posto 24/7 Centro')).toBe('posto 24/7 centro');
  });
});
