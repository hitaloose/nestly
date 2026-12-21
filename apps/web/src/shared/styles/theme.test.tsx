import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';

// Read from disk because Vitest empties the CSS it imports (`css: false`).
const theme = readFileSync(resolve(import.meta.dirname, 'theme.css'), 'utf8');

// iOS Safari zooms the page into a focused field whose text is smaller than this.
const SMALLEST_FONT_WITHOUT_ZOOM = '16px';

describe('theme', () => {
  it('keeps every typing field large enough for the iPhone not to zoom in', () => {
    render(
      <div style={{ fontSize: '14px' }}>
        <style>{theme}</style>
        <input aria-label="Nome" />
        <input aria-label="Horário" type="time" />
        <select aria-label="Mês" />
        <textarea aria-label="Nota" />
      </div>,
    );

    for (const name of ['Nome', 'Horário', 'Mês', 'Nota']) {
      expect(getComputedStyle(screen.getByLabelText(name)).fontSize).toBe(
        SMALLEST_FONT_WITHOUT_ZOOM,
      );
    }
  });
});
