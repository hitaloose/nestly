import { formatMoney, type MonthOutlookResponse } from '@nestly/shared';

export interface MonthLeft {
  text: string;
  isOver: boolean;
}

/** "Restam R$ 2.387,10 para os próximos 14 dias", or how much went over the plan. */
export function describeMonthLeft({
  freeCents,
  daysLeft,
}: Pick<MonthOutlookResponse, 'freeCents' | 'daysLeft'>): MonthLeft {
  if (freeCents < 0) {
    return { text: `Passou ${formatMoney(-freeCents)} do planejado`, isOver: true };
  }
  return { text: `Restam ${formatMoney(freeCents)} ${describeDaysLeft(daysLeft)}`, isOver: false };
}

function describeDaysLeft(daysLeft: number): string {
  if (daysLeft === 0) {
    return 'até o fim do mês';
  }
  return daysLeft === 1 ? 'para o próximo dia' : `para os próximos ${daysLeft} dias`;
}
