/** Próximos meses shows this many months, starting with the next one. */
export const FORECAST_MONTH_COUNT = 12;

export interface ForecastCardBillResponse {
  institution: string;
  accountName: string;
  /** YYYY-MM-DD, or null when the card cycle is unknown. */
  closingDate: string | null;
  dueDate: string | null;
  /** The whole bill, as the bank shows it. */
  totalCents: number;
  /** true when only projected installments make up the bill. */
  projected: boolean;
}

/** Card purchases that are in the bills but do not add to the month. */
export interface ForecastDeductionResponse {
  totalCents: number;
  count: number;
}

export interface ForecastCardsResponse {
  /** The bills less the deductions. */
  totalCents: number;
  bills: ForecastCardBillResponse[];
  /** Purchases that paid a monthly entry, already counted by the recurring expenses. */
  paidByRecurring: ForecastDeductionResponse;
  /** Purchases the user ignored. */
  ignored: ForecastDeductionResponse;
}

export interface ForecastRecurringChargeResponse {
  name: string;
  /** The value counted in the month: the version in force (fixed) or the average (estimated). */
  amountCents: number;
}

export interface ForecastRecurringGroupResponse {
  totalCents: number;
  /** The recurring expenses, by due date. */
  charges: ForecastRecurringChargeResponse[];
}

export interface ForecastInstallmentResponse {
  displayName: string;
  number: number;
  total: number;
  amountCents: number;
}

export interface ForecastMonthResponse {
  /** YYYY-MM */
  month: string;
  totalCents: number;
  /** Sum of the category limits; null when no category has a limit. */
  plannedCents: number | null;
  cards: ForecastCardsResponse;
  fixed: ForecastRecurringGroupResponse;
  estimated: ForecastRecurringGroupResponse;
  /** Installments in the month's card bills, real and projected, by name. */
  installments: ForecastInstallmentResponse[];
}

export interface ForecastResponse {
  months: ForecastMonthResponse[];
}
