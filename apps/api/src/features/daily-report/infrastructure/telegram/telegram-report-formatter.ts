import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import {
  DailyReport,
  NewPurchase,
  NewPurchases,
  ReportForecastMonth,
  ReportLimit,
  ReportMonth,
} from '../../domain/daily-report';
import {
  escapeHtml,
  formatMonthName,
  formatPastMoment,
  formatShortMonthName,
  formatSignedMoney,
  formatWeekdayHeading,
  formatWholeNumber,
  formatWholeReais,
} from './telegram-formats';

/** Longest text Telegram accepts in one message. */
export const TELEGRAM_MESSAGE_LIMIT = 4096;

/** Where the homelab gateway serves the app, inside the tailnet. */
const APP_URL = 'https://nestly.taila538fd.ts.net';
const SEPARATOR = ' · ';
const DETAIL_INDENT = '    ';
const STATUS_ICONS: Record<BudgetStatus, string> = {
  over_limit: '🔴',
  near_limit: '🟠',
  normal: '🟢',
};

/** A titled part of the message; entries are never cut between two messages. */
interface Section {
  entries: string[];
}

/** The daily report as Telegram HTML, in as many messages as it needs. */
export function formatTelegramReport(report: DailyReport): string[] {
  return packIntoMessages([
    { entries: [`🏠 <b>Nestly</b>${SEPARATOR}${formatWeekdayHeading(report.today)}`] },
    newPurchasesSection(report),
    monthSection(report.month),
    nextMonthsSection(report.nextMonths),
    { entries: [`<a href="${APP_URL}">Abrir o Nestly</a>`] },
  ]);
}

function newPurchasesSection({ newPurchases, today }: DailyReport): Section {
  if (!newPurchases.syncedAt) {
    return { entries: ['🛒 Ainda não sincronizado'] };
  }
  const synced = `sincronizado ${formatPastMoment(newPurchases.syncedAt, today)}`;
  if (newPurchases.count === 0) {
    return { entries: [`🛒 Nenhuma compra nova${SEPARATOR}${synced}`] };
  }
  return {
    entries: [
      `🛒 <b>${purchaseCountOf(newPurchases.count)}</b>${SEPARATOR}${synced}`,
      ...newPurchases.shown.map(purchaseLine),
      ...hiddenPurchasesLine(newPurchases),
      ...needsReviewLine(newPurchases),
    ],
  };
}

function purchaseCountOf(count: number): string {
  return count === 1 ? '1 compra nova' : `${count} compras novas`;
}

function purchaseLine(purchase: NewPurchase): string {
  const category = purchase.categoryName ? escapeHtml(purchase.categoryName) : 'Sem categoria';
  const line = [
    escapeHtml(purchase.name),
    purchaseAmountOf(purchase),
    purchase.needsReview ? `❓ ${category}` : category,
    escapeHtml(purchase.institution),
  ].join(SEPARATOR);
  return `• ${purchase.ignored ? `<s>${line}</s>` : line}`;
}

function purchaseAmountOf({ amount, installment }: NewPurchase): string {
  const formatted = formatSignedMoney(amount);
  if (!installment) {
    return formatted;
  }
  if (installment.firstNumber === 1) {
    return `${installment.total}x ${formatted}`;
  }
  return `parcela ${installment.firstNumber} de ${installment.total}${SEPARATOR}${formatted}`;
}

function hiddenPurchasesLine({ count, shown }: NewPurchases): string[] {
  const hidden = count - shown.length;
  return hidden > 0 ? [`… e mais ${hidden}`] : [];
}

function needsReviewLine({ needsReviewCount }: NewPurchases): string[] {
  return needsReviewCount > 0 ? [`❓ ${needsReviewCount} com a categoria para revisar`] : [];
}

function monthSection({ month, spent, limits }: ReportMonth): Section {
  return {
    entries: [
      `📅 <b>${formatMonthName(month)}: ${formatWholeReais(spent)}</b>`,
      ...limits.map(limitEntry),
    ],
  };
}

function limitEntry(limit: ReportLimit): string {
  const usage = `${formatWholeReais(limit.spent)} / ${formatWholeNumber(limit.limit)}`;
  const heading = `${STATUS_ICONS[limit.status]} ${escapeHtml(limit.categoryName)} ${usage}`;
  return `${heading}\n${DETAIL_INDENT}${allowanceOf(limit)}`;
}

function allowanceOf({ available, perWeek, perDay }: ReportLimit): string {
  if (available.cents < 0) {
    return `Passou ${formatSignedMoney(Money.zero().subtract(available))} do limite`;
  }
  return [
    `Disponível ${formatSignedMoney(available)}`,
    `${formatSignedMoney(perWeek)} por semana`,
    `${formatSignedMoney(perDay)} por dia`,
  ].join(SEPARATOR);
}

function nextMonthsSection(months: readonly ReportForecastMonth[]): Section {
  return { entries: ['🔮 <b>Próximos meses</b>', ...months.map(forecastLine)] };
}

function forecastLine(forecast: ReportForecastMonth): string {
  const month = formatShortMonthName(forecast.month);
  const parts = forecastPartsOf(forecast);
  if (parts.length === 0) {
    return `${month}${SEPARATOR}Nada previsto`;
  }
  return [`${month} ${formatWholeReais(forecast.total)}`, ...parts].join(SEPARATOR);
}

function forecastPartsOf({ cards, fixed, estimated }: ReportForecastMonth): string[] {
  const parts: [string, Money][] = [
    ['cartões', cards],
    ['fixas', fixed],
    ['estimadas', estimated],
  ];
  return parts
    .filter(([, amount]) => !amount.equals(Money.zero()))
    .map(([label, amount]) => `${label} ${formatWholeNumber(amount)}`);
}

function packIntoMessages(sections: readonly Section[]): string[] {
  const messages: string[] = [];
  let current = '';
  for (const section of sections) {
    section.entries.forEach((entry, index) => {
      const glue = index === 0 ? '\n\n' : '\n';
      const joined = current === '' ? entry : `${current}${glue}${entry}`;
      if (joined.length <= TELEGRAM_MESSAGE_LIMIT) {
        current = joined;
        return;
      }
      messages.push(current);
      current = entry;
    });
  }
  return current === '' ? messages : [...messages, current];
}
