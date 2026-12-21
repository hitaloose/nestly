import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Page } from './Page';

function renderPage(backTo?: { to: string; label: string }) {
  render(
    <MemoryRouter>
      <Page title="Categorias" backTo={backTo}>
        <p>Conteúdo</p>
      </Page>
    </MemoryRouter>,
  );
}

describe('Page', () => {
  it('shows the title in a header outside the scrolling body', () => {
    renderPage();

    const header = screen.getByRole('banner');
    expect(
      within(header).getByRole('heading', { level: 1, name: 'Categorias' }),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByText('Conteúdo')).toBeInTheDocument();
    expect(within(header).queryByText('Conteúdo')).not.toBeInTheDocument();
  });

  it('keeps the back link in the header', () => {
    renderPage({ to: '/settings', label: 'Ajustes' });

    const backLink = within(screen.getByRole('banner')).getByRole('link', { name: 'Ajustes' });
    expect(backLink).toHaveAttribute('href', '/settings');
  });

  it('has no back link on top-level pages', () => {
    renderPage();

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('lets only the body scroll', () => {
    renderPage();

    expect(screen.getByRole('main')).toHaveClass('overflow-y-auto');
    expect(screen.getByRole('banner')).not.toHaveClass('overflow-y-auto');
  });

  it('holds hidden labels inside the body, so they never stretch the whole page', () => {
    renderPage();

    expect(screen.getByRole('main')).toHaveClass('relative');
  });

  it('shows extra header content next to the title', () => {
    render(
      <MemoryRouter>
        <Page title="Despesas" headerAside={<button type="button">Próximo mês</button>}>
          <p>Conteúdo</p>
        </Page>
      </MemoryRouter>,
    );

    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Próximo mês' }),
    ).toBeInTheDocument();
  });

  it('shows a line above the title when given one', () => {
    render(
      <MemoryRouter>
        <Page title="Hoje" eyebrow="Quinta, 17 de dezembro" />
      </MemoryRouter>,
    );

    expect(
      within(screen.getByRole('banner')).getByText('Quinta, 17 de dezembro'),
    ).toBeInTheDocument();
  });
});
