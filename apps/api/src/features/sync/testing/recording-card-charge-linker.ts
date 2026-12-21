import { CardChargeLinker } from '../application/ports/card-charge-linker';

export class RecordingCardChargeLinker implements CardChargeLinker {
  runs = 0;

  async linkCharges(): Promise<void> {
    this.runs += 1;
  }
}
