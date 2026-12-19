/** "1 loja aprendida" / "3 lojas aprendidas", or null when nothing was learned. */
export function learnedMerchantsLabel(count: number): string | null {
  if (count === 0) {
    return null;
  }
  return count === 1 ? '1 loja aprendida' : `${count} lojas aprendidas`;
}
