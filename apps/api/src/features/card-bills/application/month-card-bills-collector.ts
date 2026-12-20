import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { BillingCycle } from '../domain/billing-cycle';
import { CardBill } from '../domain/card-bill';
import { ProjectedInstallment } from '../domain/installment-plan';
import { CardForecast, CardForecastCollector } from './card-forecast-collector';
import { CARD_ACCOUNT_READER, CardAccount, CardAccountReader } from './ports/card-account.reader';
import { CardPurchase } from './ports/card-purchase.reader';
import { StoredBill, StoredBillsCollector } from './stored-bills-collector';

/** Everything known about one card in a month. */
export interface CardMonth {
  account: CardAccount;
  bill: CardBill | null;
  cycle: BillingCycle | null;
  purchases: CardPurchase[];
  projectedInstallments: ProjectedInstallment[];
}

@Injectable()
export class MonthCardBillsCollector {
  constructor(
    private readonly storedBills: StoredBillsCollector,
    private readonly forecasts: CardForecastCollector,
    @Inject(CARD_ACCOUNT_READER) private readonly accountReader: CardAccountReader,
  ) {}

  async collect(month: YearMonth): Promise<CardMonth[]> {
    const stored = await this.storedBills.inMonth(month);
    const forecast = await this.forecasts.forMonth(month);
    const accounts = await this.accountReader.findByIds(accountIdsOf(stored, forecast));
    return accounts.map((account) => cardMonthOf(account, stored, forecast));
  }
}

function accountIdsOf(stored: readonly StoredBill[], forecast: CardForecast): string[] {
  return [
    ...new Set([
      ...stored.map(({ bill }) => bill.accountId),
      ...forecast.projectedByAccountId.keys(),
    ]),
  ];
}

function cardMonthOf(
  account: CardAccount,
  stored: readonly StoredBill[],
  forecast: CardForecast,
): CardMonth {
  const storedBill = stored.find(({ bill }) => bill.accountId === account.id);
  return {
    account,
    bill: storedBill?.bill ?? null,
    cycle: forecast.cyclesByAccountId.get(account.id) ?? null,
    purchases: storedBill?.purchases ?? [],
    projectedInstallments: forecast.projectedByAccountId.get(account.id) ?? [],
  };
}
