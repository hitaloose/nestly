import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { selectChargeOptions } from '../domain/select-charge-options';
import { chargeMonthsUntil } from './charge-months';
import { findRecurringCardOrFail } from './find-recurring-card-or-fail';
import {
  PAYMENT_PURCHASE_READER,
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from './ports/payment-purchase.reader';
import { RECURRING_CARD_READER, RecurringCardReader } from './ports/recurring-card.reader';

/** Recent purchases of a card, for the user to point at the one that is a recurring expense. */
@Injectable()
export class ListCardChargeOptionsUseCase {
  constructor(
    @Inject(RECURRING_CARD_READER) private readonly cards: RecurringCardReader,
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(cardAccountId: string): Promise<PaymentPurchaseDetails[]> {
    const card = await findRecurringCardOrFail(this.cards, cardAccountId);
    const months = chargeMonthsUntil(currentMonthOf(this.clock));
    const purchases = await this.purchases.findInMonths(months);
    return selectChargeOptions(purchases.filter(({ accountId }) => accountId === card.id));
  }
}
