import { FakeClock } from './fake-clock';

describe('FakeClock', () => {
  it('returns the instant it was set to', () => {
    const clock = new FakeClock(new Date('2026-12-18T10:00:00Z'));

    expect(clock.now().toISOString()).toBe('2026-12-18T10:00:00.000Z');
  });

  it('can be moved to another instant', () => {
    const clock = new FakeClock(new Date('2026-12-18T10:00:00Z'));

    clock.setNow(new Date('2027-01-02T08:00:00Z'));

    expect(clock.now().toISOString()).toBe('2027-01-02T08:00:00.000Z');
  });

  it('does not let callers mutate its instant', () => {
    const clock = new FakeClock(new Date('2026-12-18T10:00:00Z'));

    clock.now().setFullYear(1999);

    expect(clock.now().getUTCFullYear()).toBe(2026);
  });
});
