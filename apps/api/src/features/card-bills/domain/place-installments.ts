import { BilledInstallment, InstallmentPlan } from './installment-plan';

/** Puts each installment in the plan of its purchase, answering the plans that changed. */
export function placeInstallments(
  plans: readonly InstallmentPlan[],
  installments: readonly BilledInstallment[],
  newPlanId: () => string,
): InstallmentPlan[] {
  const allPlans = [...plans];
  const touched = new Set<InstallmentPlan>();
  for (const installment of installments) {
    releaseFromOtherPlans(allPlans, installment).forEach((plan) => touched.add(plan));
    const recordedIn = recordInPlan(allPlans, installment, newPlanId);
    if (recordedIn) {
      touched.add(recordedIn);
    }
  }
  return [...touched];
}

/** Records the installment in its plan, starting one if needed; null when already there. */
function recordInPlan(
  plans: InstallmentPlan[],
  installment: BilledInstallment,
  newPlanId: () => string,
): InstallmentPlan | null {
  const plan = plans.find((candidate) => candidate.includes(installment));
  if (!plan) {
    const started = InstallmentPlan.start(newPlanId(), installment);
    plans.push(started);
    return started;
  }
  if (plan.transactionIds.includes(installment.transactionId)) {
    return null;
  }
  plan.record(installment);
  return plan;
}

// A pending installment may first land in one bill and later be posted to another.
function releaseFromOtherPlans(
  plans: readonly InstallmentPlan[],
  installment: BilledInstallment,
): InstallmentPlan[] {
  const holders = plans.filter(
    (plan) =>
      plan.transactionIds.includes(installment.transactionId) && !plan.includes(installment),
  );
  for (const plan of holders) {
    plan.release(installment.transactionId);
  }
  return holders;
}
