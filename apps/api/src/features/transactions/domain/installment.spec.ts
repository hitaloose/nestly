import { Installment } from './installment';
import { InvalidInstallmentError } from './transaction-errors';

describe('Installment', () => {
  it('keeps the installment number and the total', () => {
    const installment = Installment.create(3, 10);

    expect(installment.number).toBe(3);
    expect(installment.total).toBe(10);
  });

  it('accepts the last installment', () => {
    expect(Installment.create(10, 10).number).toBe(10);
  });

  it.each([
    [0, 10],
    [11, 10],
    [1.5, 10],
    [1, 0],
  ])('rejects installment %p of %p', (number, total) => {
    expect(() => Installment.create(number, total)).toThrow(InvalidInstallmentError);
  });

  it('equals another installment with the same number and total', () => {
    expect(Installment.create(2, 5).equals(Installment.create(2, 5))).toBe(true);
    expect(Installment.create(2, 5).equals(Installment.create(3, 5))).toBe(false);
  });
});
