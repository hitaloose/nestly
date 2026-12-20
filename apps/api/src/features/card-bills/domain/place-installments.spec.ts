import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { BilledInstallment, InstallmentPlan } from './installment-plan';
import { placeInstallments } from './place-installments';

const month = (value: string) => YearMonth.parse(value);

function installment(overrides: Partial<BilledInstallment> = {}): BilledInstallment {
  return {
    transactionId: 'tx-magalu-3',
    accountId: 'account-1',
    merchantKey: 'magazine luiza',
    displayName: 'Magazine Luiza',
    number: 3,
    total: 10,
    amount: Money.fromCents(3990),
    billMonth: month('2026-12'),
    ...overrides,
  };
}

function sequentialIds(): () => string {
  let next = 0;
  return () => `plan-${++next}`;
}

describe('placeInstallments', () => {
  it('starts a plan for an installment of a new purchase', () => {
    const touched = placeInstallments([], [installment()], sequentialIds());

    expect(touched.map((plan) => plan.id)).toEqual(['plan-1']);
    expect(touched[0]?.transactionIds).toEqual(['tx-magalu-3']);
  });

  it('records the next installment in the plan of its purchase', () => {
    const plan = InstallmentPlan.start('plan-existing', installment());

    const touched = placeInstallments(
      [plan],
      [installment({ transactionId: 'tx-magalu-4', number: 4, billMonth: month('2027-01') })],
      sequentialIds(),
    );

    expect(touched.map((touchedPlan) => touchedPlan.id)).toEqual(['plan-existing']);
    expect(plan.transactionIds).toEqual(['tx-magalu-3', 'tx-magalu-4']);
  });

  it('keeps apart two equal purchases made in different months', () => {
    const touched = placeInstallments(
      [],
      [
        installment(),
        installment({ transactionId: 'tx-magalu-twin-1', number: 1, billMonth: month('2026-12') }),
      ],
      sequentialIds(),
    );

    expect(touched).toHaveLength(2);
  });

  it('moves an installment whose bill changed to the plan of its new month', () => {
    const oldPlan = InstallmentPlan.start('plan-old', installment({ billMonth: month('2027-01') }));

    const touched = placeInstallments([oldPlan], [installment()], sequentialIds());

    expect(touched.map((plan) => plan.id).sort()).toEqual(['plan-1', 'plan-old']);
    expect(oldPlan.transactionIds).toEqual([]);
  });

  it('touches nothing when the installment is already in its plan', () => {
    const plan = InstallmentPlan.start('plan-existing', installment());

    expect(placeInstallments([plan], [installment()], sequentialIds())).toEqual([]);
  });
});
