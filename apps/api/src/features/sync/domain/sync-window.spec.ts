import { syncWindowStart } from './sync-window';

describe('syncWindowStart', () => {
  it('starts 90 days before the São Paulo date', () => {
    expect(syncWindowStart(new Date('2026-12-18T15:00:00Z'))).toBe('2026-09-19');
  });

  it('counts from the São Paulo date when UTC is already the next day', () => {
    expect(syncWindowStart(new Date('2026-12-19T02:00:00Z'))).toBe('2026-09-19');
  });
});
