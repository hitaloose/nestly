import { CATEGORY_COLORS } from '@nestly/shared';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div role="radiogroup" aria-label="Cor" className="flex flex-wrap gap-x-1 gap-y-1">
      {CATEGORY_COLORS.map(({ hex, label }) => {
        const selected = hex === value;
        return (
          <button
            key={hex}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            onClick={() => onChange(hex)}
            className="flex size-touch items-center justify-center"
          >
            <span
              style={{ backgroundColor: hex }}
              className={`size-8 rounded-full border-2 border-surface ${
                selected ? 'ring-2 ring-ink' : 'ring-1 ring-border'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
