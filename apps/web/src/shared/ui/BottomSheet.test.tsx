import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BottomSheet } from './BottomSheet';

function renderSheet(open: boolean) {
  const onClose = vi.fn();
  render(
    <BottomSheet open={open} title="Editar categoria" onClose={onClose}>
      <label>
        Nome
        <input />
      </label>
    </BottomSheet>,
  );
  return { onClose };
}

describe('BottomSheet', () => {
  it('shows a dialog named by its title when open', () => {
    renderSheet(true);

    expect(screen.getByRole('dialog', { name: 'Editar categoria' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome')).toBeInTheDocument();
  });

  it('renders nothing when closed', () => {
    renderSheet(false);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('moves focus to the first field when opened', () => {
    renderSheet(true);

    expect(screen.getByLabelText('Nome')).toHaveFocus();
  });

  it('closes with the close button', async () => {
    const { onClose } = renderSheet(true);

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes with Escape', async () => {
    const { onClose } = renderSheet(true);

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when the backdrop is clicked', async () => {
    const { onClose } = renderSheet(true);

    await userEvent.click(screen.getByTestId('bottom-sheet-backdrop'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the title and the header in place while the body scrolls', () => {
    render(
      <BottomSheet open title="Compras" header={<p>Filtro</p>} onClose={vi.fn()}>
        <p>Lista</p>
      </BottomSheet>,
    );

    const body = screen.getByText('Lista').parentElement;
    expect(body).toHaveClass('overflow-y-auto');
    expect(body).not.toContainElement(screen.getByText('Filtro'));
    expect(body).not.toContainElement(screen.getByRole('button', { name: 'Fechar' }));
  });
});
