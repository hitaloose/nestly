import { Chip } from '../../../shared/ui/Chip';

interface InstitutionFilterProps {
  institutions: readonly string[];
  selected: string | null;
  onSelect: (institution: string | null) => void;
}

export function InstitutionFilter({ institutions, selected, onSelect }: InstitutionFilterProps) {
  return (
    <div role="group" aria-label="Filtrar por banco" className="flex flex-wrap gap-2">
      <Chip selected={selected === null} onClick={() => onSelect(null)}>
        Todas
      </Chip>
      {institutions.map((institution) => (
        <Chip
          key={institution}
          selected={selected === institution}
          onClick={() => onSelect(institution)}
        >
          {institution}
        </Chip>
      ))}
    </div>
  );
}
