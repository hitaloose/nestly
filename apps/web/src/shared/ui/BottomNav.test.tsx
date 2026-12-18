import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { BottomNav } from './BottomNav';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  );
}

describe('BottomNav', () => {
  it('links to the five main sections', () => {
    renderAt('/');

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    const links = Array.from(nav.querySelectorAll('a')).map((link) => [
      link.textContent,
      link.getAttribute('href'),
    ]);

    expect(links).toEqual([
      ['Hoje', '/'],
      ['Despesas', '/transactions'],
      ['Orçamento', '/budget'],
      ['Próximos', '/forecast'],
      ['Ajustes', '/settings'],
    ]);
  });

  it('marks only Hoje as current on the home page', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Despesas' })).not.toHaveAttribute('aria-current');
  });

  it('keeps a section current on its nested pages', () => {
    renderAt('/transactions/bills');

    expect(screen.getByRole('link', { name: 'Despesas' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current');
  });
});
