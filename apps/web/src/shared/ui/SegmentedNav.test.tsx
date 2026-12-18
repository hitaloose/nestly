import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { SegmentedNav } from './SegmentedNav';

const ITEMS = [
  { to: '/transactions', label: 'Compras' },
  { to: '/transactions/bills', label: 'Contas do mês' },
];

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <SegmentedNav label="Tipo de despesa" items={ITEMS} />
    </MemoryRouter>,
  );
}

describe('SegmentedNav', () => {
  it('links to each segment', () => {
    renderAt('/transactions');

    const nav = screen.getByRole('navigation', { name: 'Tipo de despesa' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contas do mês' })).toHaveAttribute(
      'href',
      '/transactions/bills',
    );
  });

  it('marks only the exact current segment', () => {
    renderAt('/transactions/bills');

    expect(screen.getByRole('link', { name: 'Contas do mês' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Compras' })).not.toHaveAttribute('aria-current');
  });
});
