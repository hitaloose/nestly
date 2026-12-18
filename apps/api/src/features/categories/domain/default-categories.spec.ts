import { CATEGORY_COLORS } from '@nestly/shared';
import { DEFAULT_CATEGORIES } from './default-categories';

describe('DEFAULT_CATEGORIES', () => {
  it('lists the eleven seed categories in order', () => {
    expect(DEFAULT_CATEGORIES.map(({ name }) => name)).toEqual([
      'Mercado',
      'Restaurantes',
      'Transporte',
      'Moradia',
      'Contas da casa',
      'Saúde',
      'Lazer',
      'Compras',
      'Assinaturas',
      'Educação',
      'Outros',
    ]);
  });

  it('gives each category its palette color', () => {
    expect(DEFAULT_CATEGORIES.map(({ color }) => color)).toEqual(
      CATEGORY_COLORS.map(({ hex }) => hex),
    );
  });
});
