import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('tells how full it is', () => {
    render(<ProgressBar label="Mercado" percentage={92} tone="warning" />);

    const bar = screen.getByRole('progressbar', { name: 'Mercado' });
    expect(bar).toHaveAttribute('aria-valuenow', '92');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('never goes past full or below empty', () => {
    render(
      <>
        <ProgressBar label="Lazer" percentage={140} tone="danger" />
        <ProgressBar label="Estornos" percentage={-20} tone="primary" />
      </>,
    );

    expect(screen.getByRole('progressbar', { name: 'Lazer' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    expect(screen.getByRole('progressbar', { name: 'Estornos' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
  });

  it('has a light version to sit on the primary color', () => {
    render(<ProgressBar label="Dezembro" percentage={59} tone="inverse" />);

    const bar = screen.getByRole('progressbar', { name: 'Dezembro' });
    expect(bar).toHaveClass('bg-white/20');
    expect(bar.firstElementChild).toHaveClass('bg-white');
  });
});
