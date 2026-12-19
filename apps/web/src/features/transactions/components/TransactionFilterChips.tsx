import { Chip } from '../../../shared/ui/Chip';
import { ALL_TRANSACTIONS, type TransactionFilter } from '../lib/transaction-filter';

interface TransactionFilterChipsProps {
  institutions: readonly string[];
  reviewCount: number;
  selected: TransactionFilter;
  onSelect: (filter: TransactionFilter) => void;
}

export function TransactionFilterChips({
  institutions,
  reviewCount,
  selected,
  onSelect,
}: TransactionFilterChipsProps) {
  return (
    <div role="group" aria-label="Filtrar compras" className="flex flex-wrap gap-2">
      <Chip selected={selected.kind === 'all'} onClick={() => onSelect(ALL_TRANSACTIONS)}>
        Todas
      </Chip>
      {institutions.map((institution) => (
        <Chip
          key={institution}
          selected={selected.kind === 'institution' && selected.institution === institution}
          onClick={() => onSelect({ kind: 'institution', institution })}
        >
          {institution}
        </Chip>
      ))}
      {reviewCount > 0 && (
        <Chip
          tone="danger"
          selected={selected.kind === 'review'}
          onClick={() => onSelect({ kind: 'review' })}
        >
          {`Revisar · ${reviewCount}`}
        </Chip>
      )}
    </div>
  );
}
