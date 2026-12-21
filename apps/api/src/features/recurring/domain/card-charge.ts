/** The credit card a recurring expense is charged to, such as a subscription. */
export interface CardCharge {
  readonly accountId: string;
  /** How the bank names whoever charges it; null until a charge is linked for the first time. */
  readonly merchantName: string | null;
}
