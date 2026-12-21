import type { DailyReportDeliveryResponse } from '@nestly/shared';
import { Card } from '../../../shared/ui/Card';
import { useDailyReportStatus } from '../hooks/useDailyReportStatus';
import { useSendDailyReport } from '../hooks/useSendDailyReport';
import {
  dailyReportErrorMessage,
  describeDailyReportDelivery,
  describeDailyReportStatus,
} from '../lib/daily-report-messages';

export function TelegramSection() {
  const { data: status } = useDailyReportStatus();
  const sendReport = useSendDailyReport();

  return (
    <section className="flex flex-col gap-1.5" aria-labelledby="telegram-title">
      <h2 id="telegram-title" className="text-xs font-semibold tracking-wider text-muted uppercase">
        Telegram
      </h2>
      <Card>
        <div className="flex min-h-12 items-center justify-between gap-3 py-1.5">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Relatório diário</p>
            {status && <p className="text-xs text-muted">{describeDailyReportStatus(status)}</p>}
          </div>
          <button
            type="button"
            disabled={!status?.configured || sendReport.isPending}
            onClick={() => sendReport.mutate()}
            className="min-h-touch shrink-0 text-[13px] font-semibold text-primary disabled:text-muted"
          >
            {sendReport.isPending ? 'Enviando…' : 'Enviar relatório agora'}
          </button>
        </div>
        <SendOutcome sendReport={sendReport} />
      </Card>
    </section>
  );
}

function SendOutcome({ sendReport }: { sendReport: ReturnType<typeof useSendDailyReport> }) {
  if (sendReport.isSuccess) {
    return <DeliveryOutcome delivery={sendReport.data} />;
  }
  if (sendReport.isError) {
    return (
      <p role="alert" className="pb-2.5 text-xs text-danger">
        {dailyReportErrorMessage(sendReport.error)}
      </p>
    );
  }
  return null;
}

function DeliveryOutcome({ delivery }: { delivery: DailyReportDeliveryResponse }) {
  const nobodyGotIt = delivery.sentTo === 0;
  return (
    <p
      role={nobodyGotIt ? 'alert' : 'status'}
      className={`pb-2.5 text-xs ${nobodyGotIt ? 'text-danger' : 'text-success'}`}
    >
      {describeDailyReportDelivery(delivery)}
    </p>
  );
}
