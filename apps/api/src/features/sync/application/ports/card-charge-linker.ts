export const CARD_CHARGE_LINKER = Symbol('CardChargeLinker');

/** Links the fresh card purchases to the recurring expenses they charged. */
export interface CardChargeLinker {
  /** Never fails the sync: the purchases are already stored, and the next sync tries again. */
  linkCharges(): Promise<void>;
}
