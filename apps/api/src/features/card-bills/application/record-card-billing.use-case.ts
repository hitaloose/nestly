import { Inject, Injectable } from '@nestjs/common';
import { CardBillingRecorder } from './card-billing-recorder';
import { CardCycleKeeper } from './card-cycle-keeper';
import { CARD_ACCOUNT_READER, CardAccountReader } from './ports/card-account.reader';
import { RecordCardBillingCommand } from './record-card-billing.command';

/** Records what a sync brought about the cards: cycles, closed bills and where each purchase goes. */
@Injectable()
export class RecordCardBillingUseCase {
  constructor(
    @Inject(CARD_ACCOUNT_READER) private readonly accountReader: CardAccountReader,
    private readonly cycleKeeper: CardCycleKeeper,
    private readonly cardRecorder: CardBillingRecorder,
  ) {}

  async execute(command: RecordCardBillingCommand): Promise<void> {
    const accounts = await this.accountReader.findByPluggyIds(
      command.cards.map((card) => card.pluggyAccountId),
    );
    const accountIdsByPluggyId = new Map(
      accounts.map((account) => [account.pluggyAccountId, account.id]),
    );
    for (const input of command.cards) {
      const accountId = accountIdsByPluggyId.get(input.pluggyAccountId);
      if (accountId) {
        const cycle = await this.cycleKeeper.refresh(accountId, input.billingCycle);
        await this.cardRecorder.record({ accountId, cycle, input });
      }
    }
  }
}
