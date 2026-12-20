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
});
