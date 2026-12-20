import { Inject, Injectable } from '@nestjs/common';
import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { buildMonthCardBill, MonthCardBill } from '../domain/month-card-bill';
import { CardMonth, MonthCardBillsCollector } from './month-card-bills-collector';
import { CardAccount } from './ports/card-account.reader';

export interface CardBillOfMonth {
  account: CardAccount;
  bill: MonthCardBill;
}

/** What each card charges in a month: its stored bill, or the installments projected into it. */
@Injectable()
export class GetMonthCardBillsUseCase {
  constructor(
    private readonly collector: MonthCardBillsCollector,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(month: YearMonth): Promise<CardBillOfMonth[]> {
    const today = CalendarDate.fromInstant(this.clock.now(), APP_TIME_ZONE);
    const cardMonths = await this.collector.collect(month);
    return cardMonths
      .flatMap((cardMonth) => billOf(cardMonth, month, today))
      .sort(byInstitutionAndName);
  }
}

function billOf(cardMonth: CardMonth, month: YearMonth, today: CalendarDate): CardBillOfMonth[] {
  const bill = buildMonthCardBill({
    accountId: cardMonth.account.id,
    month,
    today,
    bill: cardMonth.bill,
    cycle: cardMonth.cycle,
    purchases: cardMonth.purchases,
    projectedInstallments: cardMonth.projectedInstallments,
  });
  return bill ? [{ account: cardMonth.account, bill }] : [];
}

function byInstitutionAndName(first: CardBillOfMonth, second: CardBillOfMonth): number {
  return (
    first.account.institution.localeCompare(second.account.institution, 'pt-BR') ||
    first.account.name.localeCompare(second.account.name, 'pt-BR')
  );
}
