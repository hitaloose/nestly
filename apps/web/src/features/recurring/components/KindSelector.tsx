import type { RecurringKind } from '@nestly/shared';

interface KindSelectorProps {
  value: RecurringKind;
  onChange: (kind: RecurringKind) => void;
}

const KINDS: readonly { kind: RecurringKind; label: string; help: string }[] = [
  {
    kind: 'fixed',
    label: 'Fixa',
    help: 'Mesmo valor todo mês, como aluguel ou internet. Se mudar, você registra um reajuste com o mês em que passa a valer.',
  },
  {
    kind: 'estimated',
    label: 'Estimada',
    help: 'Entra pela média, como energia ou água. Quando a conta chega, você acerta o valor do mês em Despesas › Contas do mês.',
  },
];

const SEGMENT = 'h-[38px] flex-1 rounded-[9px] text-sm font-semibold';
const SELECTED = 'bg-surface text-ink shadow-sm';
const UNSELECTED = 'text-muted';

export function KindSelector({ value, onChange }: KindSelectorProps) {
  const help = KINDS.find((option) => option.kind === value)?.help;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">Tipo</span>
      <div role="radiogroup" aria-label="Tipo" className="flex gap-1 rounded-xl bg-divider p-[3px]">
        {KINDS.map((option) => (
          <button
            key={option.kind}
            type="button"
            role="radio"
            aria-checked={option.kind === value}
            onClick={() => onChange(option.kind)}
            className={`${SEGMENT} ${option.kind === value ? SELECTED : UNSELECTED}`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="text-xs leading-snug text-muted">{help}</p>
    </div>
  );
}
