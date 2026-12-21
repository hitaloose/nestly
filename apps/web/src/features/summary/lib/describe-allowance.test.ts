import { aCategoryAllowance } from '../testing/summary-builders';
import { describeAllowance } from './describe-allowance';

describe('describeAllowance', () => {
  it('tells what is available in the month, per week and per day', () => {
    expect(
      describeAllowance(
        aCategoryAllowance({ availableCents: 33000, perWeekCents: 21000, perDayCents: 3000 }),
      ),
    ).toEqual({
      available: 'Disponível R$\u00a0330,00',
      pace: 'R$\u00a0210,00 por semana · R$\u00a030,00 por dia',
    });
  });

  it('tells how much went over the limit', () => {
    expect(
      describeAllowance(
        aCategoryAllowance({ availableCents: -3200, perWeekCents: 0, perDayCents: 0 }),
      ),
    ).toEqual({ available: 'Passou R$\u00a032,00 do limite', pace: null });
  });

  it('has no pace when nothing is left', () => {
    expect(
      describeAllowance(aCategoryAllowance({ availableCents: 0, perWeekCents: 0, perDayCents: 0 })),
    ).toEqual({ available: 'Disponível R$\u00a00,00', pace: null });
  });
});
