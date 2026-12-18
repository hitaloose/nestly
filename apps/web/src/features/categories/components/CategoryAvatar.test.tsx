import { render, screen } from '@testing-library/react';
import { CategoryAvatar } from './CategoryAvatar';

describe('CategoryAvatar', () => {
  it('shows the uppercase initial of the name over the category color', () => {
    render(<CategoryAvatar name="educação" color="#6B4E2E" />);

    const avatar = screen.getByText('E');
    expect(avatar).toHaveStyle({ backgroundColor: '#6B4E2E' });
  });
});
