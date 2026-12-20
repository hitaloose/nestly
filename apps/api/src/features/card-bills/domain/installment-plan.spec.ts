import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { BilledInstallment, InstallmentPlan } from './installment-plan';

const month = (value: string) => YearMonth.parse(value);

function magaluInstallment(number: number, billMonth: string): BilledInstallment {
  return {
    transactionId: `tx-magalu-${number}`,
    accountId: 'account-1',
    merchantKey: 'magazine luiza',
    displayName: 'Magazine Luiza',
    number,
    total: 10,
    amount: Money.fromCents(3990),
    billMonth: month(billMonth),
  };
}

describe('InstallmentPlan', () => {
  it('starts from an installment, dating its first one back', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.firstMonth.toString()).toBe('2026-10');
    expect(plan.lastMonth.toString()).toBe('2027-07');
  });

  it('projects the installments still to come, one per month', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.projectedInstallmentIn(month('2027-01'))).toEqual({
      planId: 'plan-1',
      displayName: 'Magazine Luiza',
      number: 4,
      total: 10,
      amount: Money.fromCents(3990),
    });
    expect(plan.projectedInstallmentIn(month('2027-07'))?.number).toBe(10);
  });

  it('projects nothing outside the plan months', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.projectedInstallmentIn(month('2027-08'))).toBeNull();
    expect(plan.projectedInstallmentIn(month('2026-09'))).toBeNull();
  });

  it('lets the real installment replace its projection', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    plan.record(magaluInstallment(4, '2027-01'));

    expect(plan.projectedInstallmentIn(month('2027-01'))).toBeNull();
    expect(plan.transactionIds).toEqual(['tx-magalu-3', 'tx-magalu-4']);
  });

  it('projects the installments before the first one it saw as well', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.projectedInstallmentIn(month('2026-11'))?.number).toBe(2);
  });

  it('recognizes installments of the same purchase', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.includes(magaluInstallment(5, '2027-02'))).toBe(true);
  });

  it.each<[string, Partial<BilledInstallment>]>([
    ['another account', { accountId: 'account-2' }],
    ['another merchant', { merchantKey: 'amazon' }],
    ['another number of installments', { total: 12 }],
    ['another amount', { amount: Money.fromCents(4000) }],
    ['another first month', { billMonth: month('2027-03') }],
  ])('tells apart an installment of %s', (_difference, change) => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    expect(plan.includes({ ...magaluInstallment(5, '2027-02'), ...change })).toBe(false);
  });

  it('projects nothing once it lost all its installments', () => {
    const plan = InstallmentPlan.start('plan-1', magaluInstallment(3, '2026-12'));

    plan.release('tx-magalu-3');

    expect(plan.projectedInstallmentIn(month('2027-01'))).toBeNull();
  });
});
