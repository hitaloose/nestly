import { Injectable, Logger } from '@nestjs/common';
import { LinkCardChargesUseCase } from '../../../recurring/application/link-card-charges.use-case';
import { CardChargeLinker } from '../../application/ports/card-charge-linker';

/** Links the charges through the use case the recurring feature exports. */
@Injectable()
export class RecurringCardChargeLinker implements CardChargeLinker {
  private readonly logger = new Logger(RecurringCardChargeLinker.name);

  constructor(private readonly linkCardCharges: LinkCardChargesUseCase) {}

  async linkCharges(): Promise<void> {
    try {
      await this.linkCardCharges.execute();
    } catch (error) {
      this.logger.error(`Linking the card charges after the sync failed: ${String(error)}`);
    }
  }
}
