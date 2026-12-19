import { InvalidRecurringNameError } from './recurring-errors';
import { RecurringName } from './recurring-name';

describe('RecurringName', () => {
  it('trims surrounding spaces', () => {
    expect(RecurringName.create('  Aluguel  ').value).toBe('Aluguel');
  });

  it('rejects a blank name', () => {
    expect(() => RecurringName.create('   ')).toThrow(InvalidRecurringNameError);
  });

  it('accepts a name with exactly 40 characters', () => {
    const name = 'a'.repeat(40);

    expect(RecurringName.create(name).value).toBe(name);
  });

  it('rejects a name longer than 40 characters', () => {
    expect(() => RecurringName.create('a'.repeat(41))).toThrow(InvalidRecurringNameError);
  });
});
