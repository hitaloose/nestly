import { CATEGORY_COLORS, CATEGORY_NAME_MAX_LENGTH } from './categories';

const HEX_COLOR = /^#[0-9A-F]{6}$/;
const PALETTE_SIZE = 11;

describe('CATEGORY_COLORS', () => {
  it('offers the eleven seed colors', () => {
    expect(CATEGORY_COLORS).toHaveLength(PALETTE_SIZE);
  });

  it('uses uppercase #RRGGBB hex values', () => {
    for (const { hex } of CATEGORY_COLORS) {
      expect(hex).toMatch(HEX_COLOR);
    }
  });

  it('never repeats a color or a label', () => {
    const hexes = new Set(CATEGORY_COLORS.map(({ hex }) => hex));
    const labels = new Set(CATEGORY_COLORS.map(({ label }) => label));

    expect(hexes.size).toBe(PALETTE_SIZE);
    expect(labels.size).toBe(PALETTE_SIZE);
  });
});

describe('CATEGORY_NAME_MAX_LENGTH', () => {
  it('allows names of up to 40 characters', () => {
    expect(CATEGORY_NAME_MAX_LENGTH).toBe(40);
  });
});
