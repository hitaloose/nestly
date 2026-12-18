import { Clock } from '../domain/clock';

export class FakeClock implements Clock {
  private current: Date;

  constructor(now: Date) {
    this.current = new Date(now);
  }

  now(): Date {
    return new Date(this.current);
  }

  setNow(now: Date): void {
    this.current = new Date(now);
  }
}
