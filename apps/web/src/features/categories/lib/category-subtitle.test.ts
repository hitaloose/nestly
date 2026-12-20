import { formatMoney } from '@nestly/shared';
import { categorySubtitle } from './category-subtitle';

describe('categorySubtitle', () => {
  it('shows the limit and the learned merchants of an active category', () => {
    expect(categorySubtitle({ archived: false, limitCents: 120000, learnedMerchantCount: 6 })).toBe(
      `Limite ${formatMoney(120000)} · 6 lojas aprendidas`,
    );
  });

  it('says when an active category has no limit', () => {
    expect(categorySubtitle({ archived: false, limitCents: null, learnedMerchantCount: 0 })).toBe(
      'Sem limite',
    );
  });

  it('shows only the learned merchants of an archived category', () => {
    expect(categorySubtitle({ archived: true, limitCents: null, learnedMerchantCount: 2 })).toBe(
      '2 lojas aprendidas',
    );
    expect(
      categorySubtitle({ archived: true, limitCents: null, learnedMerchantCount: 0 }),
    ).toBeNull();
  });
});
