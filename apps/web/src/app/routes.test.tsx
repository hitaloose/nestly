import { render, screen } from '@testing-library/react';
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

  it('shows a not found message for unknown paths', () => {
    renderAt('/nope');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });
});
