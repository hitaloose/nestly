export const RECURRING_CARD_READER = Symbol('RecurringCardReader');

/** A credit card a recurring expense may be charged to. */
export interface RecurringCard {
  id: string;
  institution: string;
  name: string;
}

export interface RecurringCardReader {
  findAll(): Promise<RecurringCard[]>;
}
