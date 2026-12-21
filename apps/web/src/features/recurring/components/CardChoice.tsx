import { Chip } from '../../../shared/ui/Chip';
import { useCards } from '../hooks/useCards';
import { cardLabel } from '../lib/card-labels';

interface CardChoiceProps {
  value: string | null;
  onChange: (cardAccountId: string | null) => void;
}

/** The credit card an expense is charged to, such as a subscription; hidden without any card. */
export function CardChoice({ value, onChange }: CardChoiceProps) {
  const { data: cards = [] } = useCards();
  if (cards.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">Cartão</span>
      <div className="flex flex-wrap gap-2">
        <Chip selected={value === null} onClick={() => onChange(null)}>
          Sem cartão
        </Chip>
        {cards.map((card) => (
          <Chip key={card.id} selected={card.id === value} onClick={() => onChange(card.id)}>
            {cardLabel(card, cards)}
          </Chip>
        ))}
      </div>
    </div>
  );
}
