export const CARD_ACCOUNT_READER = Symbol('CardAccountReader');

export interface CardAccount {
  id: string;
  pluggyAccountId: string;
  institution: string;
  name: string;
}

export interface CardAccountReader {
  /** Unknown ids are left out. */
  findByIds(ids: readonly string[]): Promise<CardAccount[]>;
  /** Unknown Pluggy ids are left out. */
  findByPluggyIds(pluggyAccountIds: readonly string[]): Promise<CardAccount[]>;
}
