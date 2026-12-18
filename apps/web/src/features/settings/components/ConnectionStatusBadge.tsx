import type { ConnectionStatus } from '@nestly/shared';

const BADGES: Record<ConnectionStatus, { label: string; className: string }> = {
  active: { label: 'Ativa', className: 'bg-success-soft text-success' },
  needs_action: { label: 'Rever', className: 'bg-danger-soft text-danger' },
  outdated: { label: 'Desatualizada', className: 'bg-divider text-muted' },
};

export function ConnectionStatusBadge({ status }: { status: ConnectionStatus }) {
  const { label, className } = BADGES[status];
  return (
    <span
      className={`rounded-md px-[7px] py-[3px] text-[11px] font-bold tracking-wide uppercase ${className}`}
    >
      {label}
    </span>
  );
}
