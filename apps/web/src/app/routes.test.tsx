import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryWrapper } from '../test/render-with-providers';
import { stubFetch } from '../test/stub-fetch';
import { routes } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const QueryWrapper = createQueryWrapper();
  render(
    <QueryWrapper>
      <RouterProvider router={router} />
    </QueryWrapper>,
  );
}

describe('routes', () => {
  beforeEach(() => {
    stubFetch(() => ({ status: 200, body: [] }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { path: '/', title: 'Hoje' },
    { path: '/transactions', title: 'Despesas' },
    { path: '/transactions/bills', title: 'Despesas' },
    { path: '/budget', title: 'Orçamento' },
    { path: '/forecast', title: 'Próximos meses' },
    { path: '/settings', title: 'Ajustes' },
    { path: '/settings/recurring', title: 'Recorrentes' },
    { path: '/settings/categories', title: 'Categorias' },
  ])('shows "$title" at $path', ({ path, title }) => {
    renderAt(path);

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });

  it('shows the bottom navigation on every page', () => {
    renderAt('/budget');

    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument();
  });

  it.each([
    { path: '/settings/categories', back: '/settings' },
    { path: '/settings/recurring', back: '/settings' },
  ])('keeps the back link to Ajustes in the header at $path', ({ path, back }) => {
    renderAt(path);

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: 'Ajustes' })).toHaveAttribute('href', back);
  });

  it('keeps the bottom navigation outside the scrolling body', () => {
    renderAt('/settings');

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(screen.getByRole('main')).not.toContainElement(nav);
  });

  it('shows a not found message for unknown paths', () => {
    renderAt('/nope');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });
});
