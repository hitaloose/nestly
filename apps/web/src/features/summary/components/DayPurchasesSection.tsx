import type { TransactionResponse } from '@nestly/shared';
import { useId } from 'react';
import { Card } from '../../../shared/ui/Card';
import { TransactionRow } from '../../transactions/components/TransactionRow';
import { SummarySection } from './SummarySection';

interface DayPurchasesSectionProps {
  title: string;
  transactions: readonly TransactionResponse[];
  paidBills: ReadonlyMap<string, string>;
  link?: { to: string; label: string };
}

export function DayPurchasesSection({
  title,
  transactions,
  paidBills,
  link,
}: DayPurchasesSectionProps) {
  const headingId = useId();
  return (
    <SummarySection headingId={headingId} title={title} link={link}>
      {transactions.length === 0 ? (
        <p className="text-sm text-muted">Nenhuma compra ainda.</p>
      ) : (
        <Card>
          <ul aria-labelledby={headingId}>
            {transactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                paidBillName={paidBills.get(transaction.id) ?? null}
              />
            ))}
          </ul>
        </Card>
      )}
    </SummarySection>
  );
}
