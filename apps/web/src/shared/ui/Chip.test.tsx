import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chip } from './Chip';

describe('Chip', () => {
  it('tells whether it is selected', () => {
    render(
      <>
        <Chip selected onClick={() => undefined}>
          Todas
        </Chip>
        <Chip selected={false} onClick={() => undefined}>
          Nubank
        </Chip>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Nubank' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('reports clicks', async () => {
    const onClick = vi.fn();
    render(
      <Chip selected={false} onClick={onClick}>
        Nubank
      </Chip>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Nubank' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
