import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`rounded-card border border-border bg-surface px-3.5 ${className}`}>
      {children}
    </div>
  );
}
