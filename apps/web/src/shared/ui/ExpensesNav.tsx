import { SegmentedNav, type SegmentedNavItem } from './SegmentedNav';

const PURCHASES: SegmentedNavItem = { to: '/transactions', label: 'Compras' };
const BILLS: SegmentedNavItem = { to: '/transactions/bills', label: 'Contas do mês' };
const BILLS_TO_SETTLE = 'Há contas para acertar';

interface ExpensesNavProps {
  hasBillsToSettle?: boolean;
}

export function ExpensesNav({ hasBillsToSettle = false }: ExpensesNavProps) {
  const bills = hasBillsToSettle ? { ...BILLS, attention: BILLS_TO_SETTLE } : BILLS;
  return <SegmentedNav label="Tipo de despesa" items={[PURCHASES, bills]} />;
}
