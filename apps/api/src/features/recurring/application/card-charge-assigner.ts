import { Inject, Injectable } from '@nestjs/common';
import { RecurringExpense } from '../domain/recurring-expense';
import { ChargePurchaseNotOnCardError } from '../domain/recurring-errors';
import { findPaymentPurchaseOrFail } from './find-payment-purchase-or-fail';
import { findRecurringCardOrFail } from './find-recurring-card-or-fail';
import { PAYMENT_PURCHASE_READER, PaymentPurchaseReader } from './ports/payment-purchase.reader';
import { RECURRING_CARD_READER, RecurringCardReader } from './ports/recurring-card.reader';

export interface CardChargeChoice {
  /** Left out keeps the card as it is; null takes the expense off it. */
  cardAccountId?: string | null;
  /** An earlier charge of the expense, which teaches the merchant to look for. */
  chargeTransactionId?: string | null;
}

/** Applies to an expense the card, and the merchant that charges it, chosen by the user. */
@Injectable()
export class CardChargeAssigner {
  constructor(
    @Inject(RECURRING_CARD_READER) private readonly cards: RecurringCardReader,
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
  ) {}

  async assign(expense: RecurringExpense, choice: CardChargeChoice): Promise<void> {
    await this.assignCard(expense, choice.cardAccountId);
    if (choice.chargeTransactionId) {
      await this.learnMerchant(expense, choice.chargeTransactionId);
    }
  }

  private async assignCard(
    expense: RecurringExpense,
    cardAccountId: string | null | undefined,
  ): Promise<void> {
    if (cardAccountId === undefined) {
      return;
    }
    if (cardAccountId === null) {
      expense.stopChargingToCard();
      return;
    }
    const card = await findRecurringCardOrFail(this.cards, cardAccountId);
    expense.chargeToCard(card.id);
  }

  private async learnMerchant(expense: RecurringExpense, transactionId: string): Promise<void> {
    const purchase = await findPaymentPurchaseOrFail(this.purchases, transactionId);
    if (purchase.accountId !== expense.cardCharge?.accountId) {
      throw new ChargePurchaseNotOnCardError(transactionId);
    }
    expense.learnChargeMerchant(purchase.displayName);
  }
}
