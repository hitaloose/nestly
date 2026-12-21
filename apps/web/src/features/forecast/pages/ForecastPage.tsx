import type { ForecastMonthResponse } from '@nestly/shared';
import { useState } from 'react';
import { Card } from '../../../shared/ui/Card';
import { Page } from '../../../shared/ui/Page';
import { ForecastLegend } from '../components/ForecastLegend';
import { ForecastMonthButton } from '../components/ForecastMonthButton';
import { ForecastMonthCard } from '../components/ForecastMonthCard';
import { useForecast } from '../hooks/useForecast';
import { largestTotalOf, partsInUse } from '../lib/describe-forecast';

const FIRST_MONTH_INDEX = 0;
const NO_MONTH_OPEN = -1;

export function ForecastPage() {
  const { data, isPending, isError } = useForecast();

  return (
    <Page title="Próximos meses" eyebrow="Faturas, parcelas e contas que já estão contratadas">
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar a previsão.</p>}
      {data && <ForecastMonths months={data.months} />}
    </Page>
  );
}

// Only one month stays open, so the screen never turns into a long scroll of details.
function ForecastMonths({ months }: { months: readonly ForecastMonthResponse[] }) {
  const [openIndex, setOpenIndex] = useState(FIRST_MONTH_INDEX);
  const largestTotalCents = largestTotalOf(months);
  return (
    <>
      <ForecastLegend parts={partsInUse(months)} />
      <Card className="divide-y divide-divider">
        {months.map((month, index) =>
          index === openIndex ? (
            <ForecastMonthCard
              key={month.month}
              month={month}
              largestTotalCents={largestTotalCents}
              onClose={() => setOpenIndex(NO_MONTH_OPEN)}
            />
          ) : (
            <ForecastMonthButton
              key={month.month}
              month={month}
              largestTotalCents={largestTotalCents}
              onOpen={() => setOpenIndex(index)}
            />
          ),
        )}
      </Card>
    </>
  );
}
