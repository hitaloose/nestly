import { SegmentedNav, type SegmentedNavItem } from '../../../shared/ui/SegmentedNav';

const EXPENSE_SECTIONS: readonly SegmentedNavItem[] = [
  { to: '/transactions', label: 'Compras' },
  { to: '/transactions/bills', label: 'Contas do mês' },
];

export function ExpensesNav() {
  return <SegmentedNav label="Tipo de despesa" items={EXPENSE_SECTIONS} />;
}
