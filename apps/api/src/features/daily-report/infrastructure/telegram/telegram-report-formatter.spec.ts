import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { NewPurchases } from '../../domain/daily-report';
import {
  aDailyReport,
  aForecastMonth,
  aNewPurchase,
  aReportLimit,
} from '../../testing/daily-report-builders';
import { formatTelegramReport, TELEGRAM_MESSAGE_LIMIT } from './telegram-report-formatter';

// Intl puts a no-break space after "R$"; plain spaces keep the expectations readable.
function plainTextOf(messages: string[]): string {
  return messages.join('\n---\n').replace(/\u00a0/g, ' ');
}

function withPurchases(newPurchases: Partial<NewPurchases>): string {
  const report = aDailyReport();
  return plainTextOf(
    formatTelegramReport({ ...report, newPurchases: { ...report.newPurchases, ...newPurchases } }),
  );
}

describe('formatTelegramReport', () => {
  it('opens with the day', () => {
    expect(plainTextOf(formatTelegramReport(aDailyReport()))).toMatch(
      /^🏠 <b>Nestly<\/b> · Segunda, 21 de dezembro\n/,
    );
  });

  describe('new purchases', () => {
    it('lists each purchase with amount, category and bank', () => {
      expect(withPurchases({})).toContain(
        '🛒 <b>1 compra nova</b> · sincronizado às 07:02\n• iFood · R$ 54,90 · Restaurantes · Nubank',
      );
    });

    it('shows an installment purchase by its installments', () => {
      const shown = [
        aNewPurchase({
          name: 'Magalu',
          amount: Money.fromCents(15000),
          installment: { firstNumber: 1, total: 6 },
        }),
        aNewPurchase({
          name: 'Airbnb',
          amount: Money.fromCents(30000),
          installment: { firstNumber: 2, total: 6 },
        }),
      ];

      const text = withPurchases({ count: 2, shown });

      expect(text).toContain('• Magalu · 6x R$ 150,00 · Restaurantes · Nubank');
      expect(text).toContain('• Airbnb · parcela 2 de 6 · R$ 300,00 · Restaurantes · Nubank');
    });

    it('shows a refund with a minus sign and a purchase without category', () => {
      const shown = [aNewPurchase({ amount: Money.fromCents(-3990), categoryName: null })];

      expect(withPurchases({ shown })).toContain('• iFood · − R$ 39,90 · Sem categoria · Nubank');
    });

    it('marks the purchases whose category needs review and counts them', () => {
      const text = withPurchases({
        shown: [aNewPurchase({ needsReview: true })],
        needsReviewCount: 1,
      });

      expect(text).toContain('• iFood · R$ 54,90 · ❓ Restaurantes · Nubank');
      expect(text).toContain('❓ 1 com a categoria para revisar');
    });

    it('strikes through an ignored purchase', () => {
      expect(withPurchases({ shown: [aNewPurchase({ ignored: true })] })).toContain(
        '• <s>iFood · R$ 54,90 · Restaurantes · Nubank</s>',
      );
    });

    it('counts the purchases left out of the list', () => {
      expect(withPurchases({ count: 3 })).toContain('… e mais 2');
    });

    it('escapes the names the bank sent', () => {
      expect(withPurchases({ shown: [aNewPurchase({ name: 'A&B <Lanches>' })] })).toContain(
        'A&amp;B &lt;Lanches&gt;',
      );
    });

    it('tells when the last sync was on another day', () => {
      expect(withPurchases({ syncedAt: new Date('2026-12-20T10:02:00.000Z') })).toContain(
        'sincronizado ontem às 07:02',
      );
      expect(withPurchases({ syncedAt: new Date('2026-12-18T10:02:00.000Z') })).toContain(
        'sincronizado em 18/12 às 07:02',
      );
    });

    it('says when the last sync found nothing', () => {
      expect(withPurchases({ count: 0, shown: [] })).toContain(
        '🛒 Nenhuma compra nova · sincronizado às 07:02',
      );
    });

    it('says when there was no sync yet', () => {
      expect(withPurchases({ syncedAt: null, count: 0, shown: [] })).toContain(
        '🛒 Ainda não sincronizado',
      );
    });
  });

  describe('current month', () => {
    function monthText(limits = [aReportLimit()]): string {
      const report = aDailyReport();
      return plainTextOf(formatTelegramReport({ ...report, month: { ...report.month, limits } }));
    }

    it('shows what was spent in whole reais', () => {
      expect(monthText([])).toContain('📅 <b>Dezembro: R$ 4.320</b>');
    });

    it('shows what each limited category can still spend', () => {
      expect(monthText()).toContain(
        '🟠 Mercado R$ 850 / 1.000\n    Disponível R$ 150,00 · R$ 105,00 por semana · R$ 15,00 por dia',
      );
    });

    it('marks a category within its limit as normal', () => {
      expect(monthText([aReportLimit({ status: 'normal' })])).toContain('🟢 Mercado');
    });

    it('shows how much an over-limit category went over', () => {
      const over = aReportLimit({
        categoryName: 'Restaurantes',
        limit: Money.fromCents(40000),
        spent: Money.fromCents(43200),
        status: 'over_limit',
        available: Money.fromCents(-3200),
        perWeek: Money.zero(),
        perDay: Money.zero(),
      });

      expect(monthText([over])).toContain(
        '🔴 Restaurantes R$ 432 / 400\n    Passou R$ 32,00 do limite',
      );
    });
  });

  describe('next months', () => {
    function forecastText(nextMonths = [aForecastMonth()]): string {
      return plainTextOf(formatTelegramReport({ ...aDailyReport(), nextMonths }));
    }

    it('shows the total and its parts in whole reais', () => {
      expect(forecastText()).toContain(
        '🔮 <b>Próximos meses</b>\nJan R$ 6.120 · cartões 3.200 · fixas 2.500 · estimadas 420',
      );
    });

    it('leaves out the empty parts', () => {
      const month = aForecastMonth({
        month: YearMonth.parse('2027-02'),
        total: Money.fromCents(250000),
        cards: Money.zero(),
        estimated: Money.zero(),
      });

      expect(forecastText([month])).toContain('Fev R$ 2.500 · fixas 2.500');
    });

    it('says when nothing is expected', () => {
      const month = aForecastMonth({
        total: Money.zero(),
        cards: Money.zero(),
        fixed: Money.zero(),
        estimated: Money.zero(),
      });

      expect(forecastText([month])).toContain('Jan · Nada previsto');
    });
  });

  it('ends with a link to the app', () => {
    expect(plainTextOf(formatTelegramReport(aDailyReport()))).toMatch(
      /\n\n<a href="https:\/\/nestly\.taila538fd\.ts\.net">Abrir o Nestly<\/a>$/,
    );
  });

  it('splits a report longer than Telegram allows without cutting a line in two', () => {
    const limits = Array.from({ length: 40 }, (_, index) =>
      aReportLimit({ categoryName: `${'Categoria '.repeat(8)}${index}` }),
    );
    const report = aDailyReport();

    const messages = formatTelegramReport({ ...report, month: { ...report.month, limits } });

    expect(messages.length).toBeGreaterThan(1);
    expect(messages.every((message) => message.length <= TELEGRAM_MESSAGE_LIMIT)).toBe(true);
  });
});
