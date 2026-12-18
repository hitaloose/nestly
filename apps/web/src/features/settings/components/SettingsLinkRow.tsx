import { Link } from 'react-router';
import { ChevronRightIcon } from '../../../shared/ui/icons';

interface SettingsLinkRowProps {
  to: string;
  label: string;
  count?: number;
}

export function SettingsLinkRow({ to, label, count }: SettingsLinkRowProps) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <Link to={to} className="flex min-h-12 items-center justify-between gap-3 py-1 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="flex items-center gap-1.5 text-muted tabular-nums">
          {count}
          <ChevronRightIcon />
        </span>
      </Link>
    </li>
  );
}
