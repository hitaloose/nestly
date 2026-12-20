/** Próximos meses shows this many months, starting with the next one. */
export const FORECAST_MONTH_COUNT = 12;

export interface ForecastCardBillResponse {
  institution: string;
  accountName: string;
  /** YYYY-MM-DD, or null when the card cycle is unknown. */
  closingDate: string | null;
  dueDate: string | null;
  /** The bill total without the purchases that paid a monthly entry. */
  totalCents: number;
  /** true when only projected installments make up the bill. */
  projected: boolean;
}

export interface ForecastCardsResponse {
  totalCents: number;
  bills: ForecastCardBillResponse[];
}

export interface ForecastRecurringGroupResponse {
  totalCents: number;
  /** Names of the recurring expenses, by due date. */
  names: string[];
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
