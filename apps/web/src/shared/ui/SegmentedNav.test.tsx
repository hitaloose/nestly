import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { SegmentedNav, type SegmentedNavItem } from './SegmentedNav';

const ITEMS: SegmentedNavItem[] = [
  { to: '/transactions', label: 'Compras' },
  { to: '/transactions/bills', label: 'Contas do mês' },
];

function renderAt(path: string, items = ITEMS) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <SegmentedNav label="Tipo de despesa" items={items} />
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

  it('shows a marker on a segment that needs attention', () => {
    renderAt('/transactions', [ITEMS[0]!, { ...ITEMS[1]!, attention: 'Há contas para acertar' }]);

    expect(screen.getByRole('link', { name: /Contas do mês/ })).toHaveAccessibleName(
      /Há contas para acertar/,
    );
    expect(screen.getByRole('link', { name: 'Compras' })).toBeInTheDocument();
  });
});
