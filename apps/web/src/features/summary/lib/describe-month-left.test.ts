import { describeMonthLeft } from './describe-month-left';

describe('describeMonthLeft', () => {
  it('tells how much is left for the days after today', () => {
    expect(describeMonthLeft({ freeCents: 238710, daysLeft: 14 })).toEqual({
      text: 'Restam R$\u00a02.387,10 para os próximos 14 dias',
      isOver: false,
    });
  });

  it('speaks of a single day left in the singular', () => {
    expect(describeMonthLeft({ freeCents: 5000, daysLeft: 1 }).text).toBe(
      'Restam R$\u00a050,00 para o próximo dia',
    );
  });

  it('speaks of the end of the month on its last day', () => {
    expect(describeMonthLeft({ freeCents: 5000, daysLeft: 0 }).text).toBe(
      'Restam R$\u00a050,00 até o fim do mês',
    );
  });

  it('tells how much went over the plan', () => {
    expect(describeMonthLeft({ freeCents: -181200, daysLeft: 12 })).toEqual({
      text: 'Passou R$\u00a01.812,00 do planejado',
      isOver: true,
    });
  });
});
