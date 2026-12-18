import { useId, useState } from 'react';
import { formatRelativeMoment } from '../../../shared/lib/dates';
import { useSyncSchedule } from '../hooks/useSyncSchedule';
import { useUpdateSyncSchedule } from '../hooks/useUpdateSyncSchedule';

const TIME_PATTERN = /^\d{2}:\d{2}$/;

export function SyncScheduleRow({ now }: { now: Date }) {
  const inputId = useId();
  const { data: schedule } = useSyncSchedule();

  return (
    <div className="flex min-h-12 items-center justify-between gap-3 border-b border-divider py-1.5">
      <div>
        <label htmlFor={inputId} className="block text-sm font-semibold">
          Buscar dados todo dia às
        </label>
        {schedule && (
          <p className="text-xs text-muted">
            Próxima: {formatRelativeMoment(schedule.nextRunAt, now)}
          </p>
        )}
      </div>
      {/* Remounts with the saved time once it loads, so typing never fights the server value. */}
      <SyncTimeInput key={schedule?.time ?? ''} id={inputId} savedTime={schedule?.time ?? ''} />
    </div>
  );
}

function SyncTimeInput({ id, savedTime }: { id: string; savedTime: string }) {
  const updateSchedule = useUpdateSyncSchedule();
  const [time, setTime] = useState(savedTime);

  const changeTime = (next: string) => {
    setTime(next);
    if (TIME_PATTERN.test(next) && next !== savedTime) {
      updateSchedule.mutate(next);
    }
  };

  return (
    <input
      id={id}
      type="time"
      value={time}
      disabled={savedTime === ''}
      onChange={(event) => changeTime(event.target.value)}
      className="h-10 rounded-[10px] border border-border bg-ground px-2.5 font-display text-[15px] font-semibold tabular-nums"
    />
  );
}
