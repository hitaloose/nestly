import { Money } from '../../../shared/domain/money';
import { RecurringCharge } from './forecast-sources';

const collator = new Intl.Collator('pt-BR');

export interface RecurringChargeLine {
  name: string;
  amount: Money;
}

export interface RecurringChargeGroup {
  total: Money;
  /** By due date, then by name. */
  charges: RecurringChargeLine[];
}

export interface RecurringChargeGroups {
  fixed: RecurringChargeGroup;
  estimated: RecurringChargeGroup;
}

export function groupRecurringCharges(charges: readonly RecurringCharge[]): RecurringChargeGroups {
  const sorted = [...charges].sort(byDueDateAndName);
  return {
    fixed: groupOf(sorted.filter((charge) => charge.kind === 'fixed')),
    estimated: groupOf(sorted.filter((charge) => charge.kind === 'estimated')),
  };
}

function groupOf(charges: readonly RecurringCharge[]): RecurringChargeGroup {
  return {
    total: Money.sum(charges.map((charge) => charge.amount)),
    charges: charges.map(({ name, amount }) => ({ name, amount })),
  };
}

function byDueDateAndName(first: RecurringCharge, second: RecurringCharge): number {
  return first.dueDate.localeCompare(second.dueDate) || collator.compare(first.name, second.name);
}
