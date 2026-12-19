import type { RecurringExpenseResponse } from '@nestly/shared';
import type { ReactNode } from 'react';
import { Card } from '../../../shared/ui/Card';
import { SECTION_TITLE_CLASS } from './fields';
import { RecurringRow } from './RecurringRow';

interface RecurringSectionProps {
  title: string;
  listLabel: string;
  expenses: readonly RecurringExpenseResponse[];
  onSelect: (expense: RecurringExpenseResponse) => void;
  footer?: ReactNode;
}

export function RecurringSection({
  title,
  listLabel,
  expenses,
  onSelect,
  footer,
}: RecurringSectionProps) {
  if (expenses.length === 0) {
    return null;
  }
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className={SECTION_TITLE_CLASS}>{title}</h2>
      <Card>
        <ul aria-label={listLabel}>
          {expenses.map((expense) => (
            <RecurringRow key={expense.id} expense={expense} onSelect={onSelect} />
          ))}
        </ul>
      </Card>
      {footer}
    </section>
  );
}
