import { BudgetStatus, YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';

/** A purchase as the last sync created it; an installment purchase comes as several. */
export interface CreatedPurchase {
  accountId: string;
  institution: string;
  name: string;
  /** Of the installment, for an installment purchase. */
  amount: Money;
  occurredOn: CalendarDate;
  installment: { number: number; total: number; purchasedOn: CalendarDate | null } | null;
  categoryName: string | null;
  needsReview: boolean;
  ignored: boolean;
}

/** One line of the report: an installment purchase shows once, whatever installments came. */
export interface NewPurchase {
  institution: string;
  name: string;
  amount: Money;
  /** null for a purchase paid at once. */
  installment: { firstNumber: number; total: number } | null;
  categoryName: string | null;
  needsReview: boolean;
  ignored: boolean;
}

export interface NewPurchases {
  /** When the last sync finished; null before the first one. */
  syncedAt: Date | null;
  count: number;
  /** Newest first, at most REPORT_PURCHASE_LIMIT. */
  shown: NewPurchase[];
  needsReviewCount: number;
}

export interface ReportLimit {
  categoryName: string;
  limit: Money;
  spent: Money;
  status: BudgetStatus;
  /** Negative once the category went over its limit. */
  available: Money;
  perWeek: Money;
  perDay: Money;
}

export interface ReportMonth {
  month: YearMonth;
  spent: Money;
  /** Over their limit first, then by the share used. */
  limits: ReportLimit[];
}

export interface ReportForecastMonth {
  month: YearMonth;
  total: Money;
  cards: Money;
  fixed: Money;
  estimated: Money;
}

export interface DailyReport {
  today: CalendarDate;
  newPurchases: NewPurchases;
  month: ReportMonth;
  nextMonths: ReportForecastMonth[];
}

/** A connection that needs a look in Ajustes when the daily sync fails. */
export interface ConnectionNeedingAttention {
  institution: string;
  status: 'needs_action' | 'outdated';
}

export interface SyncFailureAlert {
  connections: ConnectionNeedingAttention[];
}
