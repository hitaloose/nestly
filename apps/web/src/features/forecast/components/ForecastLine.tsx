interface ForecastLineProps {
  title: string;
  subtitle: string;
  amount: string;
}

export function ForecastLine({ title, subtitle, amount }: ForecastLineProps) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-divider py-2 text-sm last:border-b-0">
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-muted">{subtitle}</span>
      </span>
      <span className="flex-none font-display font-semibold tabular-nums">{amount}</span>
    </li>
  );
}
