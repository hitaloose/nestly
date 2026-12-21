import { Money } from '../../../shared/domain/money';
import { recurringCharge } from '../testing/forecast-builders';
import { groupRecurringCharges } from './recurring-charges';

describe('groupRecurringCharges', () => {
  it('splits fixed and estimated charges, summing each and listing them by due date', () => {
    const groups = groupRecurringCharges([
      recurringCharge({ name: 'Internet', amount: Money.fromCents(12000), dueDate: '2027-01-15' }),
      recurringCharge({ name: 'Aluguel', amount: Money.fromCents(195000), dueDate: '2027-01-05' }),
      recurringCharge({
        name: 'Energia',
        kind: 'estimated',
        amount: Money.fromCents(21000),
        dueDate: '2027-01-20',
      }),
    ]);

    expect(groups.fixed.total.cents).toBe(207000);
    expect(groups.fixed.charges).toEqual([
      { name: 'Aluguel', amount: Money.fromCents(195000) },
      { name: 'Internet', amount: Money.fromCents(12000) },
    ]);
    expect(groups.estimated.total.cents).toBe(21000);
    expect(groups.estimated.charges).toEqual([{ name: 'Energia', amount: Money.fromCents(21000) }]);
  });

  it('breaks a due date tie by name', () => {
    const groups = groupRecurringCharges([
      recurringCharge({ name: 'Internet', dueDate: '2027-01-05' }),
      recurringCharge({ name: 'Aluguel', dueDate: '2027-01-05' }),
    ]);

    expect(groups.fixed.charges.map(({ name }) => name)).toEqual(['Aluguel', 'Internet']);
  });

  it('leaves both groups empty without charges', () => {
    const groups = groupRecurringCharges([]);

    expect(groups.fixed).toEqual({ total: Money.zero(), charges: [] });
    expect(groups.estimated).toEqual({ total: Money.zero(), charges: [] });
  });
});
